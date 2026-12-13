<p align="center">
  <img src="./public/assets/characters/king-sejong-complete.png" width="120" alt="킹세종 캐릭터">
</p>

<h1 align="center">킹세종 한글서당</h1>

<p align="center">K팝과 K드라마 속 문장으로 배우는 한글 손글씨</p>

<p align="center">
  <a href="https://github.com/kingsejong-hangeul-seodang/kingsejong-frontend">프론트엔드</a> ·
  <a href="https://github.com/kingsejong-hangeul-seodang/kingsejong-server">백엔드</a> ·
  <a href="https://github.com/kingsejong-hangeul-seodang/Python-correction-engine">교정 엔진</a>
</p>

킹세종 한글서당은 한국어를 배우는 외국인 유학생을 위한 손글씨 연습 서비스입니다. K팝·K드라마 콘텐츠나 기본 연습 문제를 고르고, 난이도에 맞는 문장을 원고지에 씁니다. 제출한 글씨의 글자·띄어쓰기·획순 피드백을 확인하고 다시 연습할 수 있습니다.

## 저장소와 역할

| 저장소                                                                                             | 제공하는 기능                                                      | 단독으로 쓸 때                                                                           |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [kingsejong-frontend](https://github.com/kingsejong-hangeul-seodang/kingsejong-frontend)           | 콘텐츠 선택, 원고지 필기, 채점 결과와 학습 기록 화면               | 샘플 콘텐츠로 화면과 필기 흐름을 체험하거나, 같은 API 규약을 구현한 백엔드에 연결        |
| [kingsejong-server](https://github.com/kingsejong-hangeul-seodang/kingsejong-server)               | 로그인, 콘텐츠, 필기 제출과 학습 기록을 제공하는 Spring Boot API   | 다른 웹·앱 클라이언트에서 사용 가능. PostgreSQL이 필요하며, 채점 기능은 교정 엔진에 연결 |
| [Python-correction-engine](https://github.com/kingsejong-hangeul-seodang/Python-correction-engine) | 원고지 칸별 필기 좌표를 받아 글자·띄어쓰기·획순을 판정하는 FastAPI | 다른 프로젝트의 서버에서 HTTP API로 호출 가능. 정확한 판정에는 정답 획 사전 필요         |

전체 서비스에서는 브라우저가 Spring Boot에 필기를 제출하고, Spring Boot가 교정 엔진을 호출한 뒤 결과를 PostgreSQL에 저장합니다.

## 처음부터 실행하기

### 1. 코드 내려받기와 도구 설치

1. 위 표의 각 GitHub 저장소에 들어가 **Code → Download ZIP**을 누르고 별도 폴더에 압축을 풉니다. GitHub 계정이나 Git 설치 없이 받을 수 있습니다.
2. 프론트엔드에는 **Node.js 24.16.0**과 함께 설치되는 **npm 11.13.0**이 필요합니다. 전체 서비스를 실행하려면 **JDK 21**, **Docker Compose를 포함한 Docker**, **Python 3.12**도 설치합니다. Docker Desktop을 사용한다면 먼저 실행해 둡니다. [Node.js 설치](https://nodejs.org/en/download/archive/v24.16.0)
3. 각 명령은 해당 저장소 폴더에서 실행합니다. Windows에서는 파일 탐색기로 해당 폴더를 열고 주소 표시줄에 `cmd`를 입력한 뒤 Enter를 누릅니다. macOS에서는 터미널에 `cd`와 공백을 입력한 뒤 폴더를 끌어다 놓고 Enter를 누릅니다. 실행 중인 서버 창은 열어 둡니다.

### 2. 교정 엔진과 정답 획 사전 준비

교정 엔진 폴더에 `requirements.txt`가 있는지 확인합니다. 동국체 TTF와 정답 획 사전은 저장소에 포함되어 있지 않습니다. **동국체(윈도우용)** ZIP에서 TTF를 꺼내 교정 엔진 폴더의 `data/fonts/DONGGUK-UNIVERSITY.ttf`로 저장합니다. [동국체 공식 다운로드](https://en.dongguk.edu/page/713)

Windows 명령 프롬프트에서 아래 명령을 한 줄씩 실행합니다. 가상환경을 만들고, 필요한 라이브러리를 설치하고, 정답 획 사전을 만든 뒤 서버를 시작하는 순서입니다.

```bat
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m app.core.stroke_vectorizer.extract --hook-len 22
.venv\Scripts\python.exe -m app.core.stroke_vectorizer.compose --all
.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

macOS에서는 첫 줄을 `python3.12 -m venv .venv`로 실행하고, 나머지 줄에서 `.venv\Scripts\python.exe`를 `.venv/bin/python`으로 바꿉니다.

생성된 사전은 `data/extracted/DONGGUK-UNIVERSITY/composed_all.json`에 저장됩니다. 엔진 주소에서 `/health`를 열어 기동을 확인하고, `/reference/가`의 응답에 `strokes`가 표시되는지 확인합니다. 팀에서 준비한 정답 획 사전이 있다면 같은 경로에 놓고 추출·조립 명령을 건너뛸 수 있습니다. [정답 획 데이터 안내](https://github.com/kingsejong-hangeul-seodang/Python-correction-engine/blob/main/docs/extracted_data.md)

### 3. 데이터베이스와 백엔드 실행

백엔드 폴더에 `docker-compose.yml`과 `gradlew.bat`가 있는지 확인합니다. 엔진을 다른 주소에서 실행했다면 백엔드 폴더에 `.env`를 만들고 `ENGINE_BASE_URL`에 백엔드에서 접근할 수 있는 엔진 주소를 설정합니다. 같은 PC에서 위 명령을 그대로 실행했다면 기본값인 `http://localhost:8000`을 사용합니다.

```bat
java -version
docker compose up -d --wait
gradlew.bat bootRun
```

Java 21이 표시되는지 확인합니다. Docker Compose가 PostgreSQL을 시작하고 Gradle이 Spring Boot를 시작합니다. macOS에서는 마지막 명령을 `./gradlew bootRun`으로 바꿉니다. 시작 후 백엔드 주소의 `/api/v1/health`에서 `status`와 `engine.status`가 모두 `ok`인지 확인합니다. [백엔드 실행 안내](https://github.com/kingsejong-hangeul-seodang/kingsejong-server#readme)

### 4. 프론트엔드 실행 및 확인

프론트엔드 폴더에서 `package.json` 옆에 `.env.local`을 만들고 `VITE_API_BASE_URL`에 **브라우저에서 접근할 수 있는 백엔드 기본 주소**를 입력합니다. Windows 메모장으로 만들 때는 저장 형식을 **모든 파일**로 선택하고 파일 이름을 `.env.local`로 지정합니다.

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

위 주소는 모든 서비스를 같은 PC의 기본 포트에서 실행했을 때의 예시입니다. 포트나 호스트를 바꿨다면 실제 주소를 입력합니다. `/api/v1` 경로는 프론트엔드가 붙입니다. [환경 변수 예시](./.env.example)

```text
node --version
npm --version
npm ci
npm run dev
```

터미널의 `Local` 주소를 브라우저에서 엽니다. 백엔드 로컬 시연 코드 **`DGU-0001`**로 로그인한 뒤 **기본 연습 → 필기 제출 → 채점 결과 → 학습 기록**을 확인합니다. 프론트 주소를 바꾼 경우 백엔드 `.env`의 `CORS_ALLOWED_ORIGINS`에 브라우저에서 실제로 연 주소를 지정하고 백엔드를 다시 시작합니다.

화면과 필기 흐름만 보려면 교정 엔진과 백엔드 실행을 건너뛰고, `.env.local`에서 서버 주소와 채점 엔드포인트를 비운 상태로 프론트엔드를 실행합니다. 데모 코드 **`DGU-001`**로 입장해 샘플 콘텐츠와 시연용 제출 결과를 볼 수 있습니다.

## 다른 프로젝트에서 사용하기

### 교정 엔진을 채점 API로 사용

위의 **2단계**만 따라 엔진과 정답 획 사전을 준비합니다. 호출하는 프로젝트의 서버에서 교정 엔진 주소로 `POST /grade` 요청을 보냅니다. 요청에는 정답 문장(`target`), 난이도(`stage`), 원고지 칸 크기(`canvas`), 칸별 획 좌표(`cells`)가 들어갑니다. 응답에서 칸별 판정과 피드백을 받습니다. 킹세종의 프론트엔드나 Spring Boot 서버 없이 이 API를 호출할 수 있습니다.

엔진 주소 뒤에 `/docs`를 붙여 열고, Swagger의 `POST /grade`에서 **Try it out**을 누릅니다. 저장소의 예시 JSON을 요청 본문에 붙여 넣고 **Execute**를 누르면 응답 형식을 확인할 수 있습니다. [채점 요청 예시](https://github.com/kingsejong-hangeul-seodang/Python-correction-engine/blob/main/tests/fixtures/grade_request_beginner.json) · [교정 엔진 API 명세](https://github.com/kingsejong-hangeul-seodang/Python-correction-engine#readme)

### Spring Boot API를 다른 웹·앱에서 호출

위의 **3단계**로 백엔드와 PostgreSQL을 시작합니다. 채점까지 사용하려면 **2단계**의 엔진도 연결합니다. 클라이언트는 `POST /api/v1/auth/login`에 로그인 코드를 보내 받은 `accessToken`을 이후 요청의 `Authorization: Bearer <token>` 헤더에 넣습니다. 콘텐츠는 `GET /api/v1/contents`, 필기 제출은 `POST /api/v1/writings`, 기록 조회는 `GET /api/v1/writings`를 사용합니다. 로컬 백엔드 주소의 `/swagger-ui.html`에서 요청·응답 형식을 확인할 수 있습니다. 브라우저 클라이언트라면 백엔드에서 해당 프론트 주소에 대한 CORS도 설정합니다. [백엔드 저장소](https://github.com/kingsejong-hangeul-seodang/kingsejong-server)

### 프론트엔드를 다른 백엔드와 연결

위의 **4단계**에서 `VITE_API_BASE_URL`을 사용할 백엔드 주소로 설정합니다. 이 프론트엔드의 로그인, 콘텐츠, 필기 제출, 학습 기록 화면을 사용하려면 연결 대상이 프론트에서 기대하는 `/api/v1` 요청·응답 형식을 제공해야 합니다. 엔드포인트와 데이터 형식은 프론트의 API 코드에서 확인할 수 있습니다. 정적으로 배포할 경우 API 주소를 빌드 환경에 설정하고, `npm run build`로 생성한 `dist/`를 게시합니다. [로그인·콘텐츠·제출 API 코드](./src/api/backend.ts) · [학습 API 코드](./src/api/study.ts) · [Vite 정적 배포 안내](https://vite.dev/guide/static-deploy.html)

### 연결 주소 정하기

| 누가 연결하나요?         | 사용할 주소                                                                                                                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 브라우저 → Spring Boot   | 브라우저에서 접근 가능한 API 주소를 `VITE_API_BASE_URL`에 지정합니다. 브라우저와 서버가 다른 기기라면 서버의 IP 또는 도메인을 사용합니다. HTTPS 프론트에서는 HTTPS API에 연결합니다.           |
| Spring Boot → 교정 엔진  | Spring Boot에서 접근 가능한 엔진 주소를 `ENGINE_BASE_URL`에 지정합니다. 엔진 포트를 바꾸면 여기도 함께 바꿉니다. Docker Compose에서는 엔진의 서비스 이름과 컨테이너 포트를 사용할 수 있습니다. |
| Spring Boot → PostgreSQL | 백엔드 설정에 PostgreSQL 주소와 접속 정보를 지정합니다. 로컬과 Docker 배포 설정은 백엔드 문서를 따릅니다.                                                                                      |

각 실행 환경에서 `localhost`는 요청을 보내는 기기나 컨테이너를 뜻합니다. 브라우저와 서버를 여러 곳에 나눠 띄우거나 포트를 바꿀 때는 위 표에 따라 각 호출 주체에서 실제로 접근 가능한 주소를 사용합니다. 세 서비스를 Docker로 배포하는 설정은 백엔드 저장소에 있습니다. [백엔드 배포 안내](https://github.com/kingsejong-hangeul-seodang/kingsejong-server/blob/main/deploy/README.md)

## 개발 환경 및 검사

| 구성                   | 사용 기술                                                       |
| ---------------------- | --------------------------------------------------------------- |
| 프론트엔드             | React `19.3.1`, TypeScript `6.0.3`, Vite `8.3.6`                |
| 한글·필기 처리         | `es-hangul` `2.4.0`, `simplify-js` `1.2.4`                      |
| 백엔드 및 데이터베이스 | Java `21`, Spring Boot `3.5`, PostgreSQL `16`                   |
| 교정 엔진              | Python `3.12`, FastAPI. 의존성은 엔진의 `requirements.txt` 참조 |

프론트엔드 폴더에서 `npm test`로 테스트, `npm run check`로 포맷·린트·빌드·에셋 검사를 실행할 수 있습니다. `npm run build`는 배포 파일을 `dist/`에 생성합니다.
