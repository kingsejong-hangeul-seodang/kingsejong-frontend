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

## 어떤 방식으로 실행할까요?

| 확인하려는 기능                                                | 필요한 구성                                                                      |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 화면 둘러보기, 샘플 콘텐츠, 원고지 필기, 시연용 제출 결과      | **프론트엔드만** 실행                                                            |
| 서버 로그인, 서버 콘텐츠 목록, 계정별 학습 기록 조회           | **프론트엔드 + Spring Boot + PostgreSQL** 실행                                   |
| 글자·띄어쓰기·획순 판정, 레벨 테스트 채점, 실제 채점 결과 저장 | **프론트엔드 + Spring Boot + PostgreSQL + Python 교정 엔진 + 정답 획 사전** 필요 |

프론트엔드만 실행하면 제출 결과에 시연용 응답이 표시됩니다. 백엔드는 제출한 필기를 Python 교정 엔진으로 보내며, 엔진은 정답 획 사전을 이용해 글자와 획순을 판정합니다.

## 빠른 시작 · 프론트엔드 데모

GitHub 계정 없이 실행할 수 있습니다. 아래는 Windows 기준이며, macOS에서는 명령 프롬프트 대신 터미널을 엽니다.

1. **Node.js `24.16.0`**을 설치합니다. 이 버전에는 npm `11.13.0`이 포함되어 있습니다. [Node.js 설치 파일](https://nodejs.org/en/download/archive/v24.16.0)
2. 프론트엔드 저장소에서 초록색 **Code → Download ZIP**을 누릅니다. ZIP 파일을 압축 해제하고, 안에 `package.json`이 보이는 폴더를 엽니다. [프론트엔드 저장소](https://github.com/kingsejong-hangeul-seodang/kingsejong-frontend)
3. Windows 파일 탐색기에서 그 폴더의 주소 표시줄에 `cmd`를 입력하고 Enter를 누릅니다. macOS에서는 터미널에 `cd `를 입력한 뒤 폴더를 창으로 끌어다 놓고 Enter를 누릅니다.
4. 열린 창에 다음 명령을 한 줄씩 입력합니다.

   ```text
   node --version
   npm --version
   npm ci
   npm run dev
   ```

   처음 두 줄은 설치 버전을 확인하고, `npm ci`는 `package-lock.json`에 기록된 라이브러리를 설치합니다. `npm run dev`를 실행한 창은 열어 둡니다.

5. 브라우저에서 터미널에 표시된 `Local` 주소를 엽니다. 기본 주소는 `http://localhost:5173`입니다.
6. 로그인 코드 **`DGU-001`**을 입력하고 온보딩을 진행합니다. **기본 연습 → 콘텐츠 선택 → 원고지에 쓰기 → 제출** 순으로 시연용 결과를 확인할 수 있습니다. 데스크톱에서는 마우스, iPad에서는 Apple Pencil로 씁니다.

새로 압축을 푼 폴더에서는 별도 설정 없이 데모가 시작됩니다. 이미 서버 연결 설정을 만든 환경에서는 `VITE_API_BASE_URL`과 `VITE_GRADING_ENDPOINT`를 비우고 개발 서버를 다시 시작하세요.

## 전체 실행 · 서버 로그인과 실제 채점

프론트엔드 외에 **JDK 21**, **Docker Compose가 포함된 Docker Desktop**, **Python 3.12**가 필요합니다. Docker Desktop은 설치 후 실행해 둡니다.

백엔드와 교정 엔진도 각각 **Code → Download ZIP**으로 내려받고 별도 폴더에 압축을 풉니다. 명령을 실행할 때는 각 폴더에서 새 터미널을 여세요. 아래 순서대로 실행한 뒤 각 서버 창을 열어 두면 됩니다. [백엔드 저장소](https://github.com/kingsejong-hangeul-seodang/kingsejong-server) · [교정 엔진 저장소](https://github.com/kingsejong-hangeul-seodang/Python-correction-engine)

### 1. 정답 획 사전을 준비하고 교정 엔진 실행

교정 엔진 폴더에서 `requirements.txt`와 `app/` 폴더가 보이는지 확인합니다.

실제 채점에 필요한 원본 폰트와 생성된 획 사전은 교정 엔진 저장소에 포함되어 있지 않습니다. 동국대학교 배포 페이지의 **동국체(윈도우용)** ZIP에서 TTF를 꺼내, 교정 엔진 폴더의 `data/fonts/DONGGUK-UNIVERSITY.ttf`로 저장합니다. [동국체 공식 다운로드](https://en.dongguk.edu/page/713)

Windows 명령 프롬프트에서 아래 명령을 순서대로 실행합니다.

```bat
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m app.core.stroke_vectorizer.extract --hook-len 22
.venv\Scripts\python.exe -m app.core.stroke_vectorizer.compose --all
.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

macOS에서는 첫 줄을 `python3.12 -m venv .venv`로 실행하고, 나머지 줄의 `.venv\Scripts\python.exe`는 `.venv/bin/python`으로 바꿉니다.

생성된 사전은 `data/extracted/DONGGUK-UNIVERSITY/composed_all.json`에 저장됩니다. 엔진을 띄운 뒤 `http://localhost:8000/health`를 열어 기동을 확인합니다. `http://localhost:8000/reference/가`에 `strokes`가 표시되면 정답 획 데이터까지 읽은 상태입니다. [교정 엔진의 획 데이터 안내](https://github.com/kingsejong-hangeul-seodang/Python-correction-engine/blob/main/docs/extracted_data.md)

### 2. 데이터베이스와 백엔드 실행

백엔드 폴더에서 `docker-compose.yml`과 `gradlew.bat`가 보이는지 확인하고, Windows 명령 프롬프트에서 아래 명령을 실행합니다.

```bat
java -version
docker compose up -d --wait
gradlew.bat bootRun
```

`java -version`에서 Java 21이 표시되는지 확인합니다. 두 번째 명령은 PostgreSQL을 시작하고, 세 번째 명령은 Spring Boot를 시작합니다. macOS에서는 마지막 명령을 `./gradlew bootRun`으로 실행합니다.

브라우저에서 `http://localhost:8080/api/v1/health`를 엽니다. 응답의 `status`와 `engine.status`가 모두 `ok`이면 백엔드에서 교정 엔진까지 연결된 상태입니다.

### 3. 프론트엔드를 백엔드에 연결

프론트엔드 폴더로 돌아갑니다. `package.json`과 같은 위치에 `.env.local` 파일을 만들고 아래 한 줄을 저장합니다. Windows 메모장으로 저장할 때는 파일 형식을 **모든 파일**로 선택하고 이름을 `.env.local`로 입력합니다.

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

`/api/v1`은 프론트엔드에서 붙입니다. 나머지 항목은 [`.env.example`](./.env.example)을 참고하세요.

이미 프론트엔드가 켜져 있다면 해당 터미널에서 `Ctrl+C`로 종료합니다. 같은 폴더에서 `npm run dev`로 다시 시작하고 **`http://localhost:5173`**을 엽니다. 백엔드의 기본 설정은 이 주소에서 들어오는 요청을 허용하므로, `5173`이 사용 중이면 해당 포트를 비운 뒤 실행합니다.

로컬 서버의 시연 코드 **`DGU-0001`**로 로그인합니다. 기본 연습에서 필기를 제출하고, 채점 결과와 학습 기록에 제출 내용이 표시되는지 확인합니다.

## 개발 환경 및 검사

| 구성                   | 사용 기술                                                       |
| ---------------------- | --------------------------------------------------------------- |
| 프론트엔드             | React `19.3.1`, TypeScript `6.0.3`, Vite `8.3.6`                |
| 한글·필기 처리         | `es-hangul` `2.4.0`, `simplify-js` `1.2.4`                      |
| 백엔드 및 데이터베이스 | Java `21`, Spring Boot `3.5`, PostgreSQL `16`                   |
| 교정 엔진              | Python `3.12`, FastAPI. 의존성은 엔진의 `requirements.txt` 참조 |

프론트엔드 폴더에서 `npm test`로 테스트, `npm run check`로 포맷·린트·빌드·에셋 검사를 실행할 수 있습니다. `npm run build`는 배포 파일을 `dist/`에 생성합니다.
