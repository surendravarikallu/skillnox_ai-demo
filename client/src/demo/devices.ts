/** Lets visitors without a microphone, camera or screen sharing (such as phone users) take the interview. */
export function installSampleDevices() {
  const video = () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 640, height: 360 });
    const draw = () => {
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Sample camera", 320, 185);
    };
    draw();
    setInterval(draw, 500);
    const track = canvas.captureStream(5).getVideoTracks()[0];
    track.getSettings = () => ({ displaySurface: "monitor" });
    return track;
  };
  const audio = () => {
    const context = new AudioContext();
    const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    buffer.getChannelData(0).forEach((_v, i, samples) => (samples[i] = (Math.random() - 0.5) * 0.4));
    const noise = Object.assign(context.createBufferSource(), { buffer, loop: true });
    const output = context.createMediaStreamDestination();
    noise.connect(output);
    noise.start();
    return output.stream.getAudioTracks()[0];
  };
  navigator.mediaDevices.getDisplayMedia = async () => new MediaStream([video()]);
  navigator.mediaDevices.getUserMedia = async (want) => new MediaStream([...(want?.video ? [video()] : []), ...(want?.audio ? [audio()] : [])]);
}
