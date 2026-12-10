.PHONY: test ui apk release
test:            ## Run the calculation tests
	node --test tests/calc.test.js
ui:              ## Screenshot the UI in a headless browser (needs Playwright)
	mkdir -p .scratch && python3 tools/ui_check.py "file://$(CURDIR)/app/src/main/assets/www/index.html" .scratch/ui
apk:             ## Build a release APK locally (needs Android SDK + Gradle 8.9)
	gradle assembleRelease
release:         ## Tag and push a release, e.g. make release V=1.1.0
	git tag v$(V) && git push origin v$(V)
