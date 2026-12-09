#include "managers/badgeManager.h"
#include "services/firestoreService.h"

static BadgeResult validationResult = BADGE_PENDING;

static String currentBadgeUid = "";

void badgeManagerInit()
{
    validationResult = BADGE_PENDING;
    currentBadgeUid = "";
}

void beginBadgeValidation(String uid)
{
    if (uid.length() == 0)
    {
        return;
    }

    currentBadgeUid = uid;
    validationResult = BADGE_PENDING;

    validateBadge(uid);
}

bool isBadgeValidationActive()
{
    return validationResult == BADGE_PENDING && currentBadgeUid.length() > 0;
}

void setBadgeValidationResult(BadgeResult result)
{
    if (validationResult != BADGE_PENDING)
    {
        return;
    }
    validationResult = result;
}

BadgeResult getBadgeValidationResult()
{
    return validationResult;
}

void resetBadgeValidation()
{
    validationResult = BADGE_PENDING;
    currentBadgeUid = "";
}

String getCurrentBadgeUid()
{
    return currentBadgeUid;
}
