package models

import (
	"gorm.io/gorm"
)

type MessageReaction struct {
	gorm.Model

	MessageID uint    `gorm:"not null;index"`
	Message   Message `gorm:"foreignKey:MessageID"`
	Reaction string   `gorm:"type:text;not null"`
}
