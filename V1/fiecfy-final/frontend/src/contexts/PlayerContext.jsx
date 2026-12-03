import { createContext, useContext, useRef, useState, useEffect } from 'react';
import { audioErrorMessage, resolveAudioUrl } from '../utils/audio';

const PlayerContext = createContext({});

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playerError, setPlayerError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  function startAudio(song) {
    const audio = audioRef.current;
    const source = resolveAudioUrl(song?.audio_url);

    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(Number(song?.duration) || 0);
    setPlayerError('');
    setIsPlaying(false);

    if (!audio || !source) {
      setIsLoading(false);
      setPlayerError('Esta faixa ainda não tem um arquivo de áudio disponível.');
      return;
    }

    audio.pause();
    audio.src = source;
    audio.load();
    setIsLoading(true);

    const playRequest = audio.play();
    if (playRequest?.then) {
      playRequest
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
          setPlayerError('Clique em reproduzir novamente para iniciar esta faixa.');
        });
    }
  }

  function playSong(song, songList = []) {
    if (!song) return;
    if (songList.length > 0) setQueue(songList);
    else if (!queue.length) setQueue([song]);

    if (currentSong?.id === song.id) {
      togglePlay();
      return;
    }
    startAudio(song);
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    setPlayerError('');
    setIsLoading(true);
    audio.play()
      .then(() => {
        setIsPlaying(true);
        setIsLoading(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsLoading(false);
        setPlayerError('Não foi possível iniciar a faixa. Tente novamente.');
      });
  }

  function playNext() {
    if (!queue.length || !currentSong) return;
    const index = queue.findIndex((song) => song.id === currentSong.id);
    startAudio(queue[(index + 1) % queue.length]);
  }

  function playPrev() {
    if (!queue.length || !currentSong) return;
    const index = queue.findIndex((song) => song.id === currentSong.id);
    startAudio(queue[(index - 1 + queue.length) % queue.length]);
  }

  function handleEnded() {
    if (queue.length > 1) playNext();
    else setIsPlaying(false);
  }

  function seek(time) {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }

  function changeVolume(value) {
    setVolume(value);
    if (audioRef.current) audioRef.current.volume = value;
  }

  function handleMetadata(event) {
    const nextDuration = event.target.duration;
    if (Number.isFinite(nextDuration) && nextDuration > 0) setDuration(nextDuration);
  }

  function handleError(event) {
    setIsPlaying(false);
    setIsLoading(false);
    setPlayerError(audioErrorMessage(event.currentTarget.error));
  }

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        isLoading,
        playerError,
        currentTime,
        duration,
        volume,
        playSong,
        togglePlay,
        playNext,
        playPrev,
        seek,
        changeVolume,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.target.currentTime)}
        onLoadedMetadata={handleMetadata}
        onCanPlay={() => setIsLoading(false)}
        onPlaying={() => { setIsPlaying(true); setIsLoading(false); setPlayerError(''); }}
        onWaiting={() => setIsLoading(true)}
        onError={handleError}
        onEnded={handleEnded}
      />
    </PlayerContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePlayer = () => useContext(PlayerContext);
