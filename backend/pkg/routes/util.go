package routes

import (
	"errors"

	"github.com/bakseter/mandagsmiddag/pkg/config"
	"github.com/bakseter/mandagsmiddag/pkg/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func currentDBUser(ctx *gin.Context, conf *config.Config) (*models.User, bool) {
	authentikUser, err := config.GetAuthentikUser(ctx)
	if err != nil {
		config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("user not authenticated")
		ctx.JSON(401, gin.H{"error": err.Error()})

		return nil, false
	}

	var user models.User
	if err := config.DB(ctx).Where("email = ?", authentikUser.Email).First(&user).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("user not found in database")
			ctx.JSON(404, gin.H{"error": "user not found in database"})
		} else {
			config.LoggerFrom(ctx, conf.Logger).WithError(err).Error("failed to fetch user")
			ctx.JSON(500, gin.H{"error": "failed to fetch user"})
		}

		return nil, false
	}

	return &user, true
}
