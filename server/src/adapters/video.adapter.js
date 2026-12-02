import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export function hasDailyConfig() {
  return process.env.NODE_ENV !== 'test' && Boolean(env.dailyApiKey);
}

export async function createVideoJoinCredentials({ consultationId, actor }) {
  const roomName = `km-room-${consultationId}`;

  if (hasDailyConfig()) {
    try {
      await fetch('https://api.daily.co/v1/rooms', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.dailyApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: roomName,
          privacy: 'private',
          properties: { exp: Math.floor(Date.now() / 1000) + 3600 }
        })
      });

      const tokenRes = await fetch('https://api.daily.co/v1/meeting-tokens', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.dailyApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          properties: {
            room_name: roomName,
            user_name: actor.name,
            is_owner: actor.role === 'mentor',
            exp: Math.floor(Date.now() / 1000) + 900
          }
        })
      });

      if (tokenRes.ok) {
        const tokenData = await tokenRes.json();
        return {
          provider: 'daily',
          roomId: roomName,
          roomToken: tokenData.token
        };
      }
    } catch (err) {
      console.warn('[VideoAdapter] Daily call failed, using internal signed room token:', err.message);
    }
  }

  const roomToken = jwt.sign(
    {
      roomId: roomName,
      consultationId: String(consultationId),
      participantId: actor.id,
      participantRole: actor.role
    },
    env.jwtSecret,
    { expiresIn: '15m', issuer: 'krishimitra-video' }
  );

  return {
    provider: 'krishimitra-webrtc',
    roomId: roomName,
    roomToken
  };
}
