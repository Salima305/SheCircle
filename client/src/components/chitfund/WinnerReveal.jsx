import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import potImage from "../../assets/chit-pot.png";

function WinnerReveal({ winner, onClose }) {
  const [stage, setStage] = useState("pot");

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage("paper"), 3500),
      setTimeout(() => setStage("winner"), 5500),
      setTimeout(() => setStage("celebrate"), 7500),
      setTimeout(() => onClose(), 9500),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onClose]);

  useEffect(() => {
    if (stage === "celebrate") {
      confetti({
        particleCount: 180,
        spread: 100,
        origin: {
          y: 0.6,
        },
      });
    }
  }, [stage]);

  return (
    <div
      className="fixed inset-0  bg-black/60  backdrop-blur-sm flex items-center justify-center
      z-50
    "
    >
      <div
        className="bg-white rounded-3xl p-10  w-[420px] text-center shadow-2xl
        overflow-hidden
      "
      >
        <AnimatePresence mode="wait">
          {stage === "pot" && (
            <motion.div
              key="pot"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <motion.img
                src={potImage}
                className="w-64 mx-auto"
                animate={{
                  rotate: [0, -5, 5, -5, 5, 0],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                }}
              />

              <h2 className="  mt-5  text-xl font-semibol text-[#1F4B43] ">
                Mixing the chits...
              </h2>
            </motion.div>
          )}

          {/* {stage === "drawing" && (
            <motion.div
              key="drawing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.img
                src={potImage}
                className="w-64 mx-auto"
                animate={{
                  rotate: [-8, 8, -8, 8, 0],
                }}
                transition={{
                  duration: 0.6,
                  repeat: 3,
                }}
              />

              <motion.div
                className="  w-20 h-28 bg-white border shadow-xl rounded mx-auto mt-[-70px]"
                animate={{
                  y: -120,
                }}
                transition={{
                  duration: 2,
                }}
              />

              <h2 className="mt-6 text-xl font-semibold">
                Selecting winner...
              </h2>
            </motion.div>
          )} */}

          {stage === "paper" && (
            <motion.div
              key="paper"
              initial={{
                rotateX: 90,
                scale: 0.5,
              }}
              animate={{
                rotateX: 0,
                scale: 1,
              }}
              transition={{
                duration: 1,
              }}
            >
              <div className=" bg-white border shadow-xl rounded-xl  w-72 h-40 mx-auto flex items-center justify-center">
                <p className=" text-gray-400 text-sm ">Revealing...</p>
              </div>
            </motion.div>
          )}

          {stage === "winner" && (
            <motion.div
              key="winner"
              initial={{
                scale: 0.7,
                opacity: 0,
              }}
              animate={{
                scale: 1,
                opacity: 1,
              }}
            >
              <div className=" bg-white border  shadow-2xl  rounded-xl  w-72 h-40  mx-auto flex  flex-col items-center justify-center">
                <p className=" text-xs text-gray-400">WINNER</p>

                <h1 className=" text-3xl font-bold text-[#1F4B43]">
                  {winner.name}
                </h1>

                <p className="text-sm mt-2">Round {winner.round}</p>
              </div>
            </motion.div>
          )}

          {stage === "celebrate" && (
            <motion.div
              key="celebrate"
              initial={{
                opacity: 0,
                scale: 0.5,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
            >
              <div className="text-7xl">🎉</div>

              <h1 className=" text-3xl font-bold mt-5 text-[#1F4B43]">
                Congratulations!
              </h1>

              <p className="mt-3">{winner.name} won the chit fund</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default WinnerReveal;
