import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: false,
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
      default: null,
    },
    googleLinkedAt: {
      type: Date,
      default: null,
    },
    feedLastVisitedAt: {
      type: Date,
      default: null,
    },
    feedPreferences: {
      type: new mongoose.Schema(
        {
          channelIds: {
            type: [String],
            default: undefined,
          },
          datePreset: {
            type: String,
            enum: ["all", "today", "week", "month", "quarter"],
          },
          durationPreset: {
            type: String,
            enum: ["any", "short", "medium", "long"],
          },
        },
        { _id: false },
      ),
      default: undefined,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("validate", function validateAuthMethod() {
  if (!this.passwordHash && !this.googleId) {
    this.invalidate(
      "passwordHash",
      "User must have a password or linked Google account.",
    );
  }
});

export function toSafeUser(user) {
  if (!user) {
    return null;
  }

  const plainUser =
    typeof user.toObject === "function" ? user.toObject() : { ...user };

  delete plainUser.passwordHash;

  return {
    id: String(plainUser._id ?? plainUser.id),
    name: plainUser.name,
    email: plainUser.email,
    googleId: plainUser.googleId ?? null,
    googleLinkedAt: plainUser.googleLinkedAt ?? null,
    createdAt: plainUser.createdAt,
    updatedAt: plainUser.updatedAt,
  };
}

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
