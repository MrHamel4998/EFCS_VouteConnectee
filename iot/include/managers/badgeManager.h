#pragma once
#include <Arduino.h>

enum BadgeResult
{
    BADGE_PENDING,
    BADGE_AUTHORIZED,
    BADGE_UNKNOWN,
    BADGE_REFUSED
};

void badgeManagerInit();

void beginBadgeValidation(String uid);
bool isBadgeValidationActive();
void setBadgeValidationResult(BadgeResult result);
BadgeResult getBadgeValidationResult();

void resetBadgeValidation();
String getCurrentBadgeUid();
