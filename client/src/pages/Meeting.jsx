import { useEffect, useRef, useState } from "react";

import socket from "../sockets";
import { useParams, useNavigate } from "react-router-dom";

import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react";

const RemoteVideo = ({ stream }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return <video ref={videoRef} autoPlay playsInline />;
};

const Meeting = () => {
  const { roomId } = useParams();

  const { communityId } = useParams();
  const navigate = useNavigate();
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionsRef = useRef({});
  const remoteStreamsRef = useRef({});
  const pendingIceCandidatesRef = useRef({});

  const [remoteStreams, setRemoteStreams] = useState({});
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [meetingMessage, setMeetingMessage] = useState("");
  const [participantNames, setParticipantNames] = useState({});
  const [participantMedia, setParticipantMedia] = useState({});

  useEffect(() => {
    const handleUserLeft = ({ userId, userName }) => {
      const peerConnection = peerConnectionsRef.current[userId];

      if (peerConnection) {
        peerConnection.close();
        delete peerConnectionsRef.current[userId];
      }

      setRemoteStreams((prev) => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });

      setMeetingMessage(`${userName} left the meeting`);

      setTimeout(() => {
        setMeetingMessage("");
      }, 3000);
    };

    socket.on("user-left", handleUserLeft);

    const handleUserJoined = ({ userId, userName }) => {
      setParticipantNames((prev) => ({
        ...prev,
        [userId]: userName,
      }));

      setMeetingMessage(`${userName} joined the meeting`);

      setTimeout(() => {
        setMeetingMessage("");
      }, 3000);
    };

    socket.on("user-joined", handleUserJoined);

    const handleExistingParticipants = (participants) => {
      const names = {};

      participants.forEach(({ userId, userName }) => {
        names[userId] = userName;
      });

      setParticipantNames(names);
    };

    socket.on("existing-participants", handleExistingParticipants);

    const handleExistingUsers = async (users) => {
      for (const userId of users) {
        const peerConnection = createPeerConnection(userId);
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);

        socket.emit("send-offer", {
          targetUserId: userId,
          offer,
        });
      }
    };

    socket.on("existing-users", handleExistingUsers);

    const handleReceiveOffer = async ({ from, offer }) => {
      const peerConnection = createPeerConnection(from);
      await peerConnection.setRemoteDescription(offer);
      const pendingCandidates = pendingIceCandidatesRef.current[from] || [];

      for (const candidate of pendingCandidates) {
        try {
          await peerConnection.addIceCandidate(candidate);
        } catch (error) {
          console.error("Failed to add queued ICE candidate:", error);
        }
      }

      delete pendingIceCandidatesRef.current[from];
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      socket.emit("send-answer", {
        targetUserId: from,
        answer,
      });
    };
    socket.on("receive-offer", handleReceiveOffer);

    const handleReceiveAnswer = async ({ from, answer }) => {
      const peerConnection = peerConnectionsRef.current[from];

      if (!peerConnection) return;

      if (peerConnection.signalingState !== "have-local-offer") return;

      await peerConnection.setRemoteDescription(answer);
      const pendingCandidates = pendingIceCandidatesRef.current[from] || [];

      for (const candidate of pendingCandidates) {
        try {
          await peerConnection.addIceCandidate(candidate);
        } catch (error) {
          console.error("Failed to add queued ICE candidate:", error);
        }
      }

      delete pendingIceCandidatesRef.current[from];
    };
    socket.on("receive-answer", handleReceiveAnswer);

    const handleReceiveIceCandidate = async ({ from, candidate }) => {
      const peerConnection = peerConnectionsRef.current[from];

      if (!peerConnection || !peerConnection.remoteDescription) {
        if (!pendingIceCandidatesRef.current[from]) {
          pendingIceCandidatesRef.current[from] = [];
        }

        pendingIceCandidatesRef.current[from].push(candidate);
        return;
      }

      try {
        await peerConnection.addIceCandidate(candidate);
      } catch (error) {
        console.error("Failed to add ICE candidate:", error);
      }
    };
    socket.on("receive-ice-candidate", handleReceiveIceCandidate);

    const handleMediaState = ({ userId, audio, video }) => {
      setParticipantMedia((prev) => ({
        ...prev,
        [userId]: {
          audio,
          video,
        },
      }));
    };

    socket.on("media-state", handleMediaState);

    const startMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        socket.emit("join-room", roomId);
      } catch (error) {
        setMeetingMessage(
          "Unable to access camera or microphone. Please check your browser permissions.",
        );

        setTimeout(() => {
          setMeetingMessage("");
        }, 4000);
      }
    };

    startMedia();

    return () => {
      socket.off("receive-ice-candidate", handleReceiveIceCandidate);
      socket.off("receive-answer", handleReceiveAnswer);
      socket.off("receive-offer", handleReceiveOffer);
      socket.off("existing-users", handleExistingUsers);
      socket.off("user-left", handleUserLeft);
      socket.off("user-joined", handleUserJoined);
      socket.off("existing-participants", handleExistingParticipants);
      socket.off("media-state", handleMediaState);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
      }
    };
  }, [communityId, roomId]);

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];

    if (!audioTrack) return;

    audioTrack.enabled = !audioTrack.enabled;
    const muted = !audioTrack.enabled;

    setIsMuted(muted);
    sendMediaState(!muted, !isCameraOff);
  };

  const toggleCamera = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];

    if (!videoTrack) return;

    videoTrack.enabled = !videoTrack.enabled;
    const cameraOff = !videoTrack.enabled;

    setIsCameraOff(cameraOff);
    sendMediaState(!isMuted, !cameraOff);
  };

  const sendMediaState = (audio, video) => {
    socket.emit("media-state", {
      roomId,
      audio,
      video,
    });
  };

  const leaveMeeting = () => {
    socket.emit("leave-room", roomId);

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      localStreamRef.current = null;
    }

    Object.values(peerConnectionsRef.current).forEach((peerConnection) => {
      peerConnection.close();
    });

    peerConnectionsRef.current = {};

    setRemoteStreams({});
    setParticipantNames({});
    setParticipantMedia({});

    navigate(`/community/${communityId}`);
  };

  const createPeerConnection = (remoteUserId) => {
    const peerConnection = new RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    localStreamRef.current.getTracks().forEach((track) => {
      peerConnection.addTrack(track, localStreamRef.current);
    });

    peerConnection.ontrack = (event) => {
      const remoteStream = event.streams[0];

      setRemoteStreams((prev) => ({
        ...prev,
        [remoteUserId]: remoteStream,
      }));

      remoteStreamsRef.current[remoteUserId] = remoteStream;
    };

    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("send-ice-candidate", {
          targetUserId: remoteUserId,
          candidate: event.candidate,
        });
      }
    };

    peerConnectionsRef.current[remoteUserId] = peerConnection;

    return peerConnection;
  };
  return (
    <div className="min-h-screen bg-gray-950 text-white relative pb-28">
      <div className="px-6 py-4 border-b border-gray-800">
        <h2 className="text-xl font-semibold">Video Meeting</h2>
      </div>

      {meetingMessage && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-gray-800/95 text-white px-5 py-2.5 rounded-full shadow-lg text-sm">
            {meetingMessage}
          </div>
        </div>
      )}

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="relative bg-gray-900 rounded-xl overflow-hidden aspect-video">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 left-3 bg-black/60 px-3 py-1 rounded-md text-sm">
            You
          </div>
        </div>

        {Object.entries(remoteStreams).map(([userId, stream]) => {
          const participantName = participantNames[userId] || "Participant";
          const isVideoOn = participantMedia[userId]?.video ?? true;

          return (
            <div
              key={userId}
              className="relative bg-gray-900 rounded-xl overflow-hidden aspect-video"
            >
              {isVideoOn ? (
                <RemoteVideo stream={stream} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800">
                  <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center mb-3">
                    <span className="text-2xl font-semibold">
                      {participantName.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  <p className="text-white font-medium">{participantName}</p>

                  <div className="flex items-center gap-2 mt-2 text-gray-400 text-sm">
                    <VideoOff size={16} />
                    <span>Camera off</span>
                  </div>
                </div>
              )}

              <div className="absolute bottom-3 left-3 bg-black/60 px-3 py-1 rounded-md text-sm">
                {participantName}
              </div>

              {!isVideoOn && (
                <div className="absolute top-3 right-3 bg-black/60 p-2 rounded-full">
                  <VideoOff size={16} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-3 bg-gray-900/95 border border-gray-700 px-4 py-3 rounded-2xl shadow-2xl">
          <button
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
            className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition"
          >
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          <button
            onClick={toggleCamera}
            aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
            className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition"
          >
            {isCameraOff ? <VideoOff size={20} /> : <Video size={20} />}
          </button>

          <button
            onClick={leaveMeeting}
            aria-label="Leave meeting"
            className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition"
          >
            <PhoneOff size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Meeting;
