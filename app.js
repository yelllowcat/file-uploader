import expressSession from "express-session";
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg"; // For other db adapters, see Prisma docs
import { PrismaClient } from "./generated/prisma/client.js";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import express from "express";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import multer from "multer";
import methodOverride from "method-override";
import initializePassport from "./config/passport.js";
import routes from "./routes/index.js";
import path from "path";
import { fileURLToPath } from "url";
import folderController from "./controllers/folderController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initializePassport(passport);
const upload = multer({ dest: "uploads/" });

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const app = express();
const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

app.set("views", "./views");
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  expressSession({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
    secret: "a santa at nasa",
    resave: true,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
    }),
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/", async (req, res) => {
  const folder = req.user ? await folderController.getRootFolder(req.user.id) : null;
  const folders = req.user ? await folderController.getAllFolders(req.user.id) : [];
  res.render("index", {
    title: "Hey",
    message: "Hello there!",
    user: req.user,
    folders,
    folder,
  });
});

app.use("/user", routes.user);
app.use("/folder", routes.folder);
app.use("/file", routes.file);

app.get("/login", (req, res) => {
  res.render("login", { title: "Hey", message: "Hello there!" });
});
app.get("/register", (req, res) => {
  res.render("register", { title: "Hey", message: "Hello there!" });
});

app.post("/logout", (req, res) => {
  req.logout();
  res.redirect("/");
});


app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
