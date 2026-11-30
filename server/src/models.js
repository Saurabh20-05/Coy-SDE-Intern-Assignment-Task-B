import mongoose from "mongoose";

const { Schema } = mongoose;
const userRef = (extra = {}) => ({
  type: Schema.Types.ObjectId,
  ref: "User",
  required: true,
  ...extra,
});

export const User = mongoose.model(
  "User",
  new Schema({
    name: { type: String, required: true },
    age: Number,
    photo: String,
    bio: String,
    location: String,
    course: String,
    interests: [String],
    isMe: { type: Boolean, default: false },
  }),
);

const swipeSchema = new Schema(
  {
    from: userRef({ index: true }),
    to: userRef(),
    direction: { type: String, enum: ["like", "pass"], required: true },
  },
  { timestamps: true },
);
swipeSchema.index({ from: 1, to: 1 }, { unique: true });
export const Swipe = mongoose.model("Swipe", swipeSchema);

export const Match = mongoose.model(
  "Match",
  new Schema(
    {
      key: { type: String, unique: true },
      users: {
        type: [{ type: Schema.Types.ObjectId, ref: "User" }],
        index: true,
      },
    },
    { timestamps: true },
  ),
);

export const pairKey = (a, b) => [String(a), String(b)].sort().join(":");

export async function getMe() {
  const me = await User.findOne({ isMe: true }).lean();
  if (!me) throw new Error("No logged-in user found. Run `npm run seed`.");
  return me;
}
