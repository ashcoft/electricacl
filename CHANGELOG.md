# [1.2.0](https://github.com/ashcoft/electricacl/compare/v1.1.9...v1.2.0) (2026-12-24)

### Bug Fixes

* **pages:** harden the demo capture and stop shipping the snapshot ([2c788a2](https://github.com/ashcoft/electricacl/commit/2c788a23c9b6ebbdfaab2a74406ec093fa8d497c))
* **pages:** make the demo drawers read-only ([e2292c4](https://github.com/ashcoft/electricacl/commit/e2292c4f4653e8a34a171d31f5e92eae3e04d03c))
* **pages:** satisfy the SonarCloud gate ([0d99a1a](https://github.com/ashcoft/electricacl/commit/0d99a1a5fa39b855e73eb2f6a5feeebba3d78cd2))

### Features

* **pages:** publish a read-only demo on GitHub Pages ([71f8bbe](https://github.com/ashcoft/electricacl/commit/71f8bbe311e5b596d44aa118f9a433cc2dac6f8a))

## [1.1.9](https://github.com/ashcoft/electricacl/compare/v1.1.8...v1.1.9) (2026-12-24)

### Bug Fixes

* **clippy:** use then_some for the eager cable-length guard ([95bec9a](https://github.com/ashcoft/electricacl/commit/95bec9a5f410bf63bd5068f4bed3a04eee23df8b))

## [1.1.8](https://github.com/ashcoft/electricacl/compare/v1.1.7...v1.1.8) (2026-12-12)

### Bug Fixes

* **deps:** patch cross-spawn, glob and websocket-driver CVEs ([#47](https://github.com/ashcoft/electricacl/issues/47)) ([158802b](https://github.com/ashcoft/electricacl/commit/158802bae0181fdf79af8777a383892924a05d57))

## [1.1.7](https://github.com/ashcoft/electricacl/compare/v1.1.6...v1.1.7) (2026-12-09)

### Bug Fixes

* **backend:** migrate the CAPTCHA client to the ureq 3 API ([8fede8e](https://github.com/ashcoft/electricacl/commit/8fede8ed4c7af77f3f1e0debc7131898adba5c40))

## [1.1.6](https://github.com/ashcoft/electricacl/compare/v1.1.5...v1.1.6) (2026-12-09)

### Bug Fixes

* **backend:** take OS randomness from getrandom, not rand_core ([37bf864](https://github.com/ashcoft/electricacl/commit/37bf8640bc7f7f5c73f437200aa6ff90b63d4896))
* **deps:** refresh package-lock.json for semantic-release 26 ([f4108ae](https://github.com/ashcoft/electricacl/commit/f4108ae7afbf288bf1d9f1a8f9ee6e074c963d52))
* **frontend:** keep the JS TypeScript compiler for vue-tsc ([d58be54](https://github.com/ashcoft/electricacl/commit/d58be542323909537fcc86346551341005e3446b))

## [1.1.5](https://github.com/ashcoft/electricacl/compare/v1.1.4...v1.1.5) (2026-12-09)


### Bug Fixes

* **backend:** migrate the PDF report to the printpdf 0.13 API ([4ccfcfa](https://github.com/ashcoft/electricacl/commit/4ccfcfadcea83db20a23fbd1d8cc8a3692adfe94))

## [1.1.4](https://github.com/ashcoft/electricacl/compare/v1.1.3...v1.1.4) (2026-12-09)


### Bug Fixes

* **ci:** fail the build when the Codecov upload fails ([170b0f0](https://github.com/ashcoft/electricacl/commit/170b0f04af4c3ab965f47123c8b82d573798882f))

## [1.1.3](https://github.com/ashcoft/electricacl/compare/v1.1.2...v1.1.3) (2026-12-07)


### Bug Fixes

* **ci:** exclude the uppercase workbook and document each seed target ([22a0bef](https://github.com/ashcoft/electricacl/commit/22a0befd002ae0ac8ab8d1c5784170191d0366c0))

## [1.1.2](https://github.com/ashcoft/electricacl/compare/v1.1.1...v1.1.2) (2026-12-07)


### Bug Fixes

* **auth:** pair hmac 0.13 with sha2 0.11 ([4141872](https://github.com/ashcoft/electricacl/commit/414187231237bef70275f591f0a8c360a1c6c7b8))

## [1.1.1](https://github.com/ashcoft/electricacl/compare/v1.1.0...v1.1.1) (2026-12-07)


### Bug Fixes

* **auth:** migrate to the argon2 0.6 password-hash API ([ee323e2](https://github.com/ashcoft/electricacl/commit/ee323e295e2dab632515cb0039c8666f286b4fbf))

# [1.1.0](https://github.com/ashcoft/electricacl/compare/v1.0.0...v1.1.0) (2026-11-27)


### Bug Fixes

* address cathodic protection review findings ([f34e0a9](https://github.com/ashcoft/electricacl/commit/f34e0a9217258654d3338fc1187efd8871f1c090))
* clone raw cathodic drawer rows ([f2601e0](https://github.com/ashcoft/electricacl/commit/f2601e0c179b3bdb9338c5b7db63fb1acdb59d0c))
* harden cathodic protection review follow-ups ([0ae3ec2](https://github.com/ashcoft/electricacl/commit/0ae3ec2b9b06fc45a5501d2f59897b873595bf68))
* keep cathodic drawer dirty tracking reactive ([77cb632](https://github.com/ashcoft/electricacl/commit/77cb63267c4778039654e41a178f7eb20c5b3c5a))


### Features

* cathodic protection calculation (03) ([a1c4c66](https://github.com/ashcoft/electricacl/commit/a1c4c66058a9fcd21277074fda45b4c799bcc51a))

# 1.0.0 (2026-11-27)


### Bug Fixes

* make the sign-out control unmistakable ([ec8619f](https://github.com/ashcoft/electricacl/commit/ec8619f5fa21d80fb1ec1818b1bafd5924195efa))
* revoke the session server-side on sign-out ([05f08aa](https://github.com/ashcoft/electricacl/commit/05f08aa9f9b4b8be304c0b97866383c474947527))
* track the seed data that the binary embeds at compile time ([565383d](https://github.com/ashcoft/electricacl/commit/565383dae8f5b4a1c64a0349ac5d13f8091013b3))


### Features

* cable sizing calculation (02) ([c77ede5](https://github.com/ashcoft/electricacl/commit/c77ede597fdd32d5ae0f8f1139ca131cafbbb975))
* electrical load list calculation service with Vue interface ([e780989](https://github.com/ashcoft/electricacl/commit/e7809898df2e2bdc5d3025d97d5b1ab2d6da8b29))
* export the calculation report as PDF ([87edcb9](https://github.com/ashcoft/electricacl/commit/87edcb98672da0b993ee6c3853e91fb4775a3a72))
* run Cap CAPTCHA behind a same-origin proxy ([f4f8c0f](https://github.com/ashcoft/electricacl/commit/f4f8c0f446e8719e6ab5416ef716e32be6dc43f7))
* sign-in with Cap CAPTCHA and TUAH/TeMS light theme ([4eae65a](https://github.com/ashcoft/electricacl/commit/4eae65a05e6e2cf211d1a22000698512b99d386b))
