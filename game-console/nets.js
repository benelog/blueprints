// 연결 정보. 회로도, 브레드보드 배선도(parts.js), 인쇄 기판(board.js)이 모두 이 연결을 따른다. "부품.핀"으로 쓴다.
const NETS = {
 BAT:["BT1.+","SW5.1"], VSW:["SW5.2","D1.A"], V5:["D1.K","C1.+","U1.5V"],
 V33:["U1.3V3","U3.VCC","C2.1"],
 GND:["BT1.-","U1.GND","U3.GND","C1.-","C2.2","SW1.2","SW2.2","SW3.2","SW4.2","BZ1.2"],
 SDA:["U1.21","U3.SDA"], SCL:["U1.22","U3.SCL"],
 LEFT:["U1.32","SW1.1"], RIGHT:["U1.33","SW2.1"], BTNB:["U1.26","SW3.1"], BTNA:["U1.25","SW4.1"],
 TONE:["U1.27","R1.1"], BUZ:["R1.2","BZ1.1"],
};
if(typeof module!=="undefined")module.exports={NETS};
