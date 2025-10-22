/** app/components/PixiStage.js (투명 오버레이 + boot/resize API 추가) */
import React, { useImperativeHandle, useRef } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

const PixiStage = React.forwardRef(function PixiStage({ style, onCollide }, ref){
  const webRef = useRef(null);
  const post = (m)=>webRef.current?.postMessage(JSON.stringify(m));

  useImperativeHandle(ref, ()=>({
    /** ★ 부팅: 캔버스 크기 + 기본 캐릭터/적 생성 */
    boot(payload){ post({ type:'boot', payload }); },
    resize(w,h){ post({ type:'resize', width:w, height:h }); },
    setDir(vx,vy){ post({ type:'char.setDir', vx, vy }); },
    stop(){ post({ type:'char.stop' }); },
    spawnEnemy(p){ post({ type:'enemy.spawn', ...p }); },
    removeEnemy(id){ post({ type:'enemy.remove', id }); },
    chaseEnemy(id,speed){ post({ type:'enemy.chase', id, speed }); },
  }));

  const onMessage = (e)=>{
    try{
      const msg = JSON.parse(e.nativeEvent.data);
      if(msg.type==='collide') onCollide?.(msg.id);
    }catch{}
  };

  return (
    <View style={[{ flex:1 }, style]}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={require('../pixi/index.html')}
        onMessage={onMessage}
        javaScriptEnabled domStorageEnabled
        allowFileAccess allowUniversalAccessFromFileURLs
        scrollEnabled={false} bounces={false} automaticallyAdjustContentInsets={false}
        style={{ flex:1, backgroundColor:'transparent' }}     /** ★ 투명 */
      />
    </View>
  );
});
export default PixiStage;
