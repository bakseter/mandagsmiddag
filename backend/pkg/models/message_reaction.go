package models

import (
	"gorm.io/gorm"
)

type MessageReaction struct {
	gorm.Model

	MessageID uint    `gorm:"not null;index"`
	Message   Message `gorm:"foreignKey:MessageID"`
	UserID    uint    `gorm:"not null;index"`
	User      User    `gorm:"foreignkey:UserID"`
	Reaction  string  `gorm:"type:text;not null"`
}
