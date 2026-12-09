# OSRS onboarding

Mandatory standard: https://github.com/ForOppdrag/.github/blob/main/RELEASE_STANDARD.md

This project requires its own OpenSSF Passing badge before the next official delivery. Registration and criterion evidence must be verified; no badge is claimed here. The local verifier fails closed unless the official API recognizes the repository as Passing or higher. Run unit tests with python3 -m unittest discover -s scripts -p 'test_check_openssf.py'. Run the live check with GITHUB_REPOSITORY=ForOppdrag/oppdrag-rag-sizer python3 scripts/check_openssf.py.

This onboarding does not yet enforce publication. Before the next official release, complete assessment, wire the verifier into actual publication jobs, configure branch and release protection, and verify CI. Keep development builds separate from official delivery.
