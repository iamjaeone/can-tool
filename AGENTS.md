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
