import express from "express";
import passport from "passport";

const router = express.Router();

//initialization 
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

//call back for google auth
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/auth/login-failed",
    successRedirect: "http://localhost:5173", 
  })
);

//created user pfoile
router.get("/profile", (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not authenticated" });
  res.json({ user: req.user });
});

//logging out
router.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("http://localhost:5173");
  });
});

export default router;
