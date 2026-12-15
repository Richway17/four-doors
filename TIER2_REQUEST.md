# Tier 2 endpoint access request — draft for Dec 22 office hours / organiser email

Subject: AnomaPay track — request for Tier 2 endpoint access for live shielded transfer (Four Doors)

Hello,

I am building Four Doors for the AnomaPay track: private crypto inheritance with amount-blind guardian confirmation and a verifiable release certificate.

What is already working and verifiable:
- Real AnomaPay SDK (@anomaorg/anoma-app-sdk v2.0.1) Pay Address generation and validation in the browser, 12/12 SDK assertions passing
- Full judge journey live: seal, grace-period block, guardian confirmation, private release with SHA-256 certificate
- Code: https://github.com/Richway17/four-doors
- Live demo: https://richway17.github.io/four-doors/

The one remaining step is a live shielded transfer. The SDK identity layer is real; mint/transfer/burn currently needs backend/indexer/Envio endpoint credentials, so the transfer is labelled simulated (Tier 1) in the app.

Could you grant endpoint access, or point me to the right contact at Heliax, so I can complete a real Tier 2 transfer before the January 15 deadline? I will document the live transaction evidence in the repo.

Thank you,
Richway
