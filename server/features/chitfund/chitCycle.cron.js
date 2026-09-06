const cron = require("node-cron");
const ChitFund = require("./chit.model");

function startChitFundSweep() {
  cron.schedule("0 9 * * *", async () => {
    const today = new Date();

    const dueFunds = await ChitFund.find({
      status: "active",
      "rounds.endDate": { $lte: today },
    });

    for (const fund of dueFunds) {
      const round = fund.rounds[fund.currentRoundIndex];

      if (round && !round.revealed && round.endDate <= today) {
        round.readyToReveal = true;
        await fund.save();
      }
    }
  });
}

module.exports = startChitFundSweep;
