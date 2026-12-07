# Apple Tap to Pay on iPhone (manual)

**The agent must not enrol, request entitlements, or submit to Apple.**

## Human steps

1. Enrol in the **Apple Developer Program** (paid).
2. Request the **Tap to Pay on iPhone development entitlement** from Apple. Key: `com.apple.developer.proximity-reader.payment.acceptance` = `true`.
3. After internal testing, request the **distribution entitlement**.
4. Ship required “How to Tap” education UI and follow Apple HIG / brand rules for Tap to Pay.
5. Submit the app for Apple review (Stripe docs: Tap to Pay on iPhone requires App Store approval; platforms subject to Apple Acceptance Platform terms). Approval timing: **TODO(UNKNOWN)**.

## Product behaviour until then

- `TAP_TO_PAY_IOS_ENABLED` defaults to `false`.
- Android Tap to Pay + **simulated reader** on iOS ship first.
- See `NEEDS_HUMAN.md`.
