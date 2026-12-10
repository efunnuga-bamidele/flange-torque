# Runbook

## Release a new version
1. Update `CHANGELOG.md` and `PROJECT_STATE.md`.
2. Run `make test`.
3. Run `make release V=x.y.z`, then wait for the **build-apk** workflow to finish.
4. Download `FlangeTorque-x.y.z.apk` from the GitHub Release. Check it with `sha256sum -c SHA256SUMS.txt`.

## Install on the phone
Open the APK on the phone. Allow "install unknown apps" for the file manager once. Updates install over the top because they use the same signing key.

## Change flange data
Edit `FLANGES` in `app/src/main/assets/www/calc.js`. `tests/calc.test.js` checks data integrity (PCD rising with DN, a star sequence for every bolt count, PN10 = PN16 and PN25 = PN40 up to DN150).

## Lost signing key
Existing installs can't be updated. Make a new key, update the four secrets, and uninstall and reinstall on the phone.
