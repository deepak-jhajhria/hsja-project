# HSJA Donation Module
Public donation route: /donate. Admin: /admin/donations. Receipt: /donation-receipt/[id].

Payee UPI ID: 91878501@ubin. This is direct UPI transfer, not a payment gateway. There is no trusted bank callback in this flow. Donor-submitted UTR is only a claim. Admin must match UTR, amount and credit in the bank statement before marking VERIFIED. Receipt is only available after verification.

Setup:
1. Run npm ci and npx prisma generate.
2. Apply the additive migration with npx prisma migrate deploy after testing on a backed-up staging database.
3. Deploy a preview and perform a small real transfer; reconcile it manually.
4. Confirm legal entity name, public contact and any tax/80G claims with management before public launch.

Acknowledgement PDF is browser print/save as PDF. No automatic bank reconciliation, refund execution, payment gateway, or tax exemption claim is included. The QR image is served by a third-party QR image service; UPI ID and intent link are also displayed.
