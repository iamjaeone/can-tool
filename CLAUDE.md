# CAN Monitor
웹 기반 CAN 모니터링 툴 (CANoe 유사)

## 핵심 기능
1. **실시간 CAN 모니터링** — Raw Trace View (타임스탬프별 전체 메시지, 최신 2000건 링 버퍼), Group View (ID별 최신값 + 수신 주기)
2. **CAN Logging** — Record 버튼으로 백엔드 녹화 시작(최대 10000건), Stop 버튼으로 중단 + CSV 즉시 다운로드
3. **Freeze/Resume** — 화면 표시만 고정(WebSocket 유지). Resume 시 기존 메시지 초기화 후 실시간 재개. Record와 독립 동작.
4. **CAN 메시지 송신** — Single Shot (1회 전송), Cyclic Transmission (주기 반복, 메시지별 Start/Stop)
5. **UDS 진단** — Single Request, Sequence (스텝 리스트에서 각 스텝 개별 전송 / Auto: 딜레이 설정 후 전체 자동 연속 전송, 에러 시 즉시 중단). UDS 메시지도 Raw Trace에 CAN 메시지로 표시.

## 아키텍처
- `frontend/` — TypeScript, React (Vite + TailwindCSS), npm, node:20-slim | 포트: `5173`
- `backend/` — Python 3.12, FastAPI, pip, python:3.12-slim | 포트: `8000`


## 개발 명령어
docker container로 구성 되어있으니, 로컬 명령어를 그대로(`cd /Users/jaewon/Documents/repos/can_monitor/frontend && npx vitest run 2>&1 | tail -60`) 절대 사용하지말고, `docker compose exec frontend vitest run 2>&1 | tail -60`와 같이 명령어를 사용해서 테스트 할 것.
```bash
docker compose up -d                          # 전체 실행
docker compose exec backend pytest            # 백엔드 테스트 (pytest + pytest-asyncio)
docker compose exec frontend npm run test     # 프론트엔드 테스트 (Vitest)
docker compose restart backend                # 백엔드 재시작
```

### REST vs WebSocket
| 용도 | 방식 |
|---|---|
| 단발성 요청 (Single Shot, UDS Single, 설정 조회) | REST |
| 실시간 CAN 수신 스트리밍, Cyclic Start/Stop 제어 | WebSocket |

## 하드웨어
- 개발 초기: `python-can`의 `virtual` 인터페이스 사용
- 기능 구현 완료 후 하드웨어(PCAN, Vector) 연결 설정 추가


# 기본 원칙

**코드 수정, 파일 생성/삭제, 설정 변경 등 모든 변경 작업은 반드시 먼저 사용자에게 설명하고 허락을 받은 후 진행한다. 허락 없이 먼저 변경하지 않는다.**

**대안이 여러 개 있을 경우, 각 대안의 장단점과 한계를 사용자에게 설명한 후 선택을 받는다.**

---

# 개발 워크플로우

## 파일 기반 상태 관리
모든 중간 결과물은 `.claude/workflow/`에 저장한다.
이 파일들이 에이전트 간 유일한 공유 메모리다.

---

## 1단계: Planning

planner 결과를 받으면 `.claude/workflow/current-feature.md`에 저장하고, 나에게 보고하고, 나의 승인을 기다려라.
승인 전까지 다음 단계 금지.

### 1-1: 승인
다음 단계로 이동
### 1-2: 피드백 반영
내가 `current-feature.md` 내용을 직접 수정하거나 텍스트로 피드백을 주면:
- planner agent 동작 방식 자체를 바꿔야 하면 `planner.md` 수정
- 피드백을 바탕으로 planner agent를 통해 1단계 반복

---

## 2단계: 기능 테스트 케이스 작성
위 `current-feature.md` 기반으로 tdd-guide agent를 활용하여, 모든 기능의 테스트 케이스에 대한 내용을 `.claude/workflow/test-plan.md`에 저장한다.

### 2-1: 승인
- 해당 테스트 케이스를 실패하도록 실제 코드 작성
- 실패 확인 후, 다음 단계로 이동
### 2-2: 피드백 반영
내가 `test-plan.md` 내용을 직접 수정하거나 텍스트로 피드백을 주면:
- tdd-guide agent 동작 방식 자체를 바꿔야 하면 `tdd-guide.md` 수정
- 피드백을 바탕으로 tdd-guide agent를 통해 2단계 반복


---

## 3단계: 구현
위 `test-plan.md` 파일을 활용하여, 기능을 구현한다.
- CAN/UDS 구현 시 `python-can`, `udsoncan`, `can-isotp` 라이브러리를 직접 활용하라
- 불확실하면 짐작하지 말고 먼저 물어봐라
- 해석이 여러 가지면 대안을 제시하라
- 더 간단한 방법이 있으면 제안하라
- 요청하지 않은 기능·추상화·유연성은 추가하지 마라

---

## 4단계: 테스트
- tdd-guide agent를 활용하여, 기능 단위 테스트 진행
### 4-1: 성공
- 성공 메시지 출력하고, 다음 단계
### 4-2: 실패
- 코드 수정후 테스트 반복

---

## 5단계 리팩토링
- 코드를 최대한 간결하게 리팩토링하기.
