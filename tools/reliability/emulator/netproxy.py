# 模擬斷網用的轉接站：127.0.0.1:8081 → 127.0.0.1:8080（Firestore 模擬器）。
# 停掉這支程式＝頁面連不到資料庫（真的斷線，交易也送不出去）；再啟動＝恢復。只轉本機，不對外。
import asyncio, os
DELAY = float(os.environ.get('DELAY', '0'))   # 秒；模擬慢網路（每段往返都延遲）
async def pipe(r, w):
    try:
        while True:
            d = await r.read(65536)
            if not d: break
            if DELAY: await asyncio.sleep(DELAY)
            w.write(d); await w.drain()
    except Exception: pass
    finally:
        try: w.close()
        except Exception: pass
async def handle(cr, cw):
    try: ur, uw = await asyncio.open_connection('127.0.0.1', 8080)
    except Exception: cw.close(); return
    await asyncio.gather(pipe(cr, uw), pipe(ur, cw))
async def main():
    srv = await asyncio.start_server(handle, '127.0.0.1', 8081)
    async with srv: await srv.serve_forever()
asyncio.run(main())
