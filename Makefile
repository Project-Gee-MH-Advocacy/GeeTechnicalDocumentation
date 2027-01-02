.PHONY: build
build:
	@node ../GeeTestingPlatform/test/merge.mjs "$$JACOCO_LIB" GeeTechnicalDocumentation
