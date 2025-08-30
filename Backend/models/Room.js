const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Room name is required"],
      trim: true,
      maxlength: [50, "Room name cannot exceed 50 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, "Description cannot exceed 200 characters"],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "admin", "member"],
          default: "member",
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
        permissions: {
          canInvite: { type: Boolean, default: false },
          canManageTasks: { type: Boolean, default: true },
          canManageLinks: { type: Boolean, default: true },
          canDeleteContent: { type: Boolean, default: false },
        },
      },
    ],
    inviteCode: {
      type: String,
      unique: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    maxMembers: {
      type: Number,
      default: 50,
      min: 2,
      max: 100,
    },
    settings: {
      allowMemberInvites: { type: Boolean, default: true },
      requireApproval: { type: Boolean, default: false },
      allowAnonymousJoin: { type: Boolean, default: false },
    },
    tags: [
      {
        type: String,
        trim: true,
        maxlength: 20,
      },
    ],
    category: {
      type: String,
      enum: ["work", "personal", "study", "project", "team", "other"],
      default: "other",
    },
    status: {
      type: String,
      enum: ["active", "archived", "private"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
roomSchema.index({ inviteCode: 1 });
roomSchema.index({ owner: 1 });
roomSchema.index({ "members.user": 1 });
roomSchema.index({ status: 1, isPublic: 1 });

// Generate unique invite code
roomSchema.pre("save", async function (next) {
  if (this.isNew && !this.inviteCode) {
    try {
      this.inviteCode = await this.generateInviteCode();
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// Instance methods
roomSchema.methods.generateInviteCode = async function () {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code;
  let isUnique = false;

  while (!isUnique) {
    code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const existingRoom = await this.constructor.findOne({ inviteCode: code });
    if (!existingRoom) {
      isUnique = true;
    }
  }

  return code;
};

roomSchema.methods.addMember = function (userId, role = "member") {
  const existingMember = this.members.find(
    (member) => member.user.toString() === userId.toString()
  );

  if (existingMember) {
    return false; // Already a member
  }

  if (this.members.length >= this.maxMembers) {
    return false; // Room is full
  }

  const permissions = {
    canInvite: role === "admin" || role === "owner",
    canManageTasks: true,
    canManageLinks: true,
    canDeleteContent: role === "admin" || role === "owner",
  };

  this.members.push({
    user: userId,
    role,
    permissions,
    joinedAt: new Date(),
  });

  return true;
};

roomSchema.methods.removeMember = function (userId) {
  const memberIndex = this.members.findIndex(
    (member) => member.user.toString() === userId.toString()
  );

  if (memberIndex === -1) {
    return false;
  }

  // Don't allow removing the owner
  if (this.members[memberIndex].role === "owner") {
    return false;
  }

  this.members.splice(memberIndex, 1);
  return true;
};

roomSchema.methods.isMember = function (userId) {
  return this.members.some(
    (member) => member.user.toString() === userId.toString()
  );
};

roomSchema.methods.getMemberRole = function (userId) {
  const member = this.members.find(
    (member) => member.user.toString() === userId.toString()
  );
  return member ? member.role : null;
};

roomSchema.methods.hasPermission = function (userId, permission) {
  const member = this.members.find(
    (member) => member.user.toString() === userId.toString()
  );

  if (!member) return false;

  if (member.role === "owner") return true;

  return member.permissions[permission] || false;
};

// Static methods
roomSchema.statics.findByInviteCode = function (inviteCode) {
  return this.findOne({ inviteCode, status: "active" });
};

roomSchema.statics.findUserRooms = function (userId) {
  return this.find({
    $or: [{ owner: userId }, { "members.user": userId }],
    status: "active",
  }).populate("owner", "name email avatar");
};

roomSchema.statics.findPublicRooms = function (limit = 20, skip = 0) {
  return this.find({
    isPublic: true,
    status: "active",
  })
    .populate("owner", "name email avatar")
    .populate("members.user", "name email avatar")
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });
};

// Virtuals
roomSchema.virtual("memberCount").get(function () {
  return this.members.length;
});

roomSchema.virtual("isFull").get(function () {
  return this.members.length >= this.maxMembers;
});

// Ensure virtuals are included in JSON output
roomSchema.set("toJSON", { virtuals: true });
roomSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Room", roomSchema);
