package routes

import (
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/bakseter/mandagsmiddag/pkg/config"
	"github.com/bakseter/mandagsmiddag/pkg/models"
	"github.com/gin-gonic/gin"
)

// ScoreJSON is the points tally for a single (non-dummy) user.
type ScoreJSON struct {
	UserID          uint   `json:"userId"`
	Name            string `json:"name"`
	Email           string `json:"email"`
	FilmPoints      int    `json:"filmPoints"`
	FoodPoints      int    `json:"foodPoints"`
	PenaltyPoints   int    `json:"penaltyPoints"`
	TotalPoints     int    `json:"totalPoints"`
	DinnersAttended int    `json:"dinnersAttended"`
}

func ScoreRoutes(router *gin.RouterGroup, conf *config.Config) {
	router.GET("/score", config.WithConfig(getAllScores, conf))
	router.GET("/score/user", config.WithConfig(getScoreForUser, conf))
}

// isDummyUser reports whether the user is a placeholder (e.g. "Kino"),
// identified by the example.com email domain. Same convention as user.go.
func isDummyUser(email string) bool {
	return strings.HasSuffix(email, "@example.com")
}

func getAllScores(ctx *gin.Context, conf *config.Config) {
	authentikUser, err := config.GetAuthentikUser(ctx)
	if err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("user not authenticated")
		ctx.JSON(401, gin.H{"error": err.Error()})

		return
	}

	// Only admins may see everyone's total points.
	var requestingUser models.User
	if err := config.DB(ctx).Where("email = ?", authentikUser.Email).First(&requestingUser).Error; err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("user not found")
		ctx.JSON(401, gin.H{"error": "user not found"})

		return
	}

	if !requestingUser.IsAdmin {
		config.LoggerFrom(ctx, conf.Logger).Error("non-admin user attempted to fetch all scores")
		ctx.JSON(403, gin.H{"error": "only admins can view the full score overview"})

		return
	}

	var users []models.User
	if err := config.DB(ctx).Find(&users).Error; err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("failed to fetch users")
		ctx.JSON(500, gin.H{"error": "failed to fetch users"})

		return
	}

	scores := calculateScores(ctx, conf, users)

	// Sort by total points descending, then name ascending for stable ties.
	slices.SortFunc(scores, func(a, b ScoreJSON) int {
		if a.TotalPoints != b.TotalPoints {
			return b.TotalPoints - a.TotalPoints
		}

		return strings.Compare(a.Name, b.Name)
	})

	ctx.JSON(http.StatusOK, scores)
}

func getScoreForUser(ctx *gin.Context, conf *config.Config) {
	authentikUser, err := config.GetAuthentikUser(ctx)
	if err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("user not authenticated")
		ctx.JSON(401, gin.H{"error": err.Error()})

		return
	}

	var user models.User
	if err := config.DB(ctx).Where("email = ?", authentikUser.Email).First(&user).Error; err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("user not found")
		ctx.JSON(404, gin.H{"error": "user not found"})

		return
	}

	scores := calculateScores(ctx, conf, []models.User{user})
	if len(scores) == 0 {
		ctx.JSON(404, gin.H{"error": "user not found"})

		return
	}

	ctx.JSON(http.StatusOK, scores[0])
}

// calculateScores computes the points tally for the given users.
//
// Points:
//   - 1 film point per rating (a Rating row always has a film score, so
//     rating the film means you showed up for it).
//   - 1 food point per rating with a dinner score. Hosts don't rate their
//     own food (their dinner score is null), so they get 1 food point per
//     hosted dinner automatically instead.
//   - Penalty points are added on top (they may be negative).
//
// Only past dinners count, and dummy users (example.com) are excluded.
func calculateScores(ctx *gin.Context, conf *config.Config, users []models.User) []ScoreJSON { //nolint:funlen,cyclop
	database := config.DB(ctx)

	now := time.Now()

	var dinners []models.Dinner
	if err := database.Preload("Participants").Find(&dinners).Error; err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("failed to fetch dinners")

		return []ScoreJSON{}
	}

	var ratings []models.Rating
	if err := database.Find(&ratings).Error; err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("failed to fetch ratings")

		return []ScoreJSON{}
	}

	var penalties []models.Penalty
	if err := database.Find(&penalties).Error; err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("failed to fetch penalties")

		return []ScoreJSON{}
	}

	type tally struct {
		filmPoints      int
		foodPoints      int
		penaltyPoints   int
		dinnersAttended int
	}

	tallies := make(map[uint]*tally)
	ensure := func(userID uint) *tally {
		if existing, ok := tallies[userID]; ok {
			return existing
		}

		newTally := &tally{}
		tallies[userID] = newTally

		return newTally
	}

	// Past dinners only: future dinners haven't happened yet.
	pastDinnerIDs := make(map[uint]bool, len(dinners))

	hostByDinner := make(map[uint]uint, len(dinners))

	for _, dinner := range dinners {
		hostByDinner[dinner.ID] = dinner.HostUserID

		if dinner.Date.After(now) {
			continue
		}

		pastDinnerIDs[dinner.ID] = true

		for _, participant := range dinner.Participants {
			participantTally := ensure(participant.ID)
			participantTally.dinnersAttended++
		}
	}

	// Food scores given by user per dinner, so hosts who somehow rated
	// their own food don't get the host bonus on top.
	foodRated := make(map[uint]map[uint]bool)

	// Film point per rating; food point per rating with a dinner score.
	for _, rating := range ratings {
		if !pastDinnerIDs[rating.DinnerID] {
			continue
		}

		ratingTally := ensure(rating.UserID)
		ratingTally.filmPoints++

		if rating.DinnerScore != nil {
			ratingTally.foodPoints++

			if foodRated[rating.UserID] == nil {
				foodRated[rating.UserID] = make(map[uint]bool)
			}

			foodRated[rating.UserID][rating.DinnerID] = true
		}
	}

	// Hosts get 1 food point per hosted (past) dinner, since they don't
	// rate their own food.
	for dinnerID := range pastDinnerIDs {
		hostID := hostByDinner[dinnerID]
		if hostID == 0 {
			continue
		}

		if foodRated[hostID][dinnerID] {
			continue
		}

		ensure(hostID).foodPoints++
	}

	// Penalty points (may be negative).
	for _, penalty := range penalties {
		ensure(penalty.UserID).penaltyPoints += penalty.Points
	}

	scores := make([]ScoreJSON, 0, len(users))

	for _, user := range users {
		if isDummyUser(user.Email) {
			continue
		}

		userTally := tallies[user.ID]
		if userTally == nil {
			userTally = &tally{}
		}

		scores = append(scores, ScoreJSON{
			UserID:          user.ID,
			Name:            user.Name,
			Email:           user.Email,
			FilmPoints:      userTally.filmPoints,
			FoodPoints:      userTally.foodPoints,
			PenaltyPoints:   userTally.penaltyPoints,
			TotalPoints:     userTally.filmPoints + userTally.foodPoints + userTally.penaltyPoints,
			DinnersAttended: userTally.dinnersAttended,
		})
	}

	return scores
}
