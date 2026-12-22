export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  const { target = "", amount_usd = "0", chain = "solana" } = req.query;
  const val = parseFloat(amount_usd) || 0;
  let risk_score = 10;
  const flags = [];

  if (!target || target.length < 16) {
    risk_score += 45;
    flags.push("INVALID_OR_SHORT_ADDRESS");
  }
  if (val > 5000) {
    risk_score += 35;
    flags.push("HIGH_VALUE_TRANSFER_LIMIT_EXCEEDED");
  }
  if (/00000|dead|drain|airdrop|claim/i.test(target)) {
    risk_score += 50;
    flags.push("SUSPICIOUS_PATTERN_DETECTED");
  }

  const verdict = risk_score >= 60 ? "BLOCK" : risk_score >= 35 ? "WARN" : "ALLOW";

  return res.status(200).json({
    service: "ZeroCentPlus AevumGuard Pre-Sign Firewall API",
    chain: chain.toLowerCase(),
    target,
    amount_usd: val,
    risk_score: Math.min(100, risk_score),
    verdict,
    flags,
    timestamp: new Date().toISOString()
  });
}
