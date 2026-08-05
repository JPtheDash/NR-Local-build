import Script from "next/script";

import { env } from "@/env";

export const CarbonatixAudioEmbed = () => {
  if (!env.CARBONATIX_AUDIO_TOKEN) {
    return null;
  }

  return (
    <>
      <Script
        id="tts"
        src="https://tts.carbonatixaudio.com/static/js/tts_player.js"
      />
      {/* eslint-disable-next-line better-tailwindcss/no-unknown-classes */}
      <div className="tts-player exclude-player">
        <div
          id="tts-shadow-root"
          data-testid="carbonatix-audio-embed"
          style={{
            display: "flex",
            alignItems: "center",
            minHeight: "80px",
          }}
          data-src={`https://api.carbonatixaudio.com/article?token=${env.CARBONATIX_AUDIO_TOKEN}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://gamalpha.com/images/tts-pre-loader.gif"
            alt="Carbonatix Pre-Player Loader"
          />
        </div>
      </div>
    </>
  );
};
