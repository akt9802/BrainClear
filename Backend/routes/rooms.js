const express = require("express");
const { body, param, query } = require("express-validator");
const { protect } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../middleware/errorHandler");
const Room = require("../models/Room");
const User = require("../models/User");

const router = express.Router();

// Validation rules
const roomValidation = [
  body("name")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Room name must be between 1 and 50 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Description cannot exceed 200 characters"),
  body("isPublic")
    .optional()
    .isBoolean()
    .withMessage("isPublic must be a boolean"),
  body("maxMembers")
    .optional()
    .isInt({ min: 2, max: 100 })
    .withMessage("Max members must be between 2 and 100"),
  body("category")
    .optional()
    .isIn(["work", "personal", "study", "project", "team", "other"])
    .withMessage("Invalid category"),
  body("tags")
    .optional()
    .isArray({ max: 5 })
    .withMessage("Tags must be an array with maximum 5 items"),
  body("tags.*")
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage("Each tag must be between 1 and 20 characters"),
];

// @route   POST /api/rooms
// @desc    Create a new room
// @access  Private
router.post(
  "/",
  protect,
  roomValidation,
  validate,
  asyncHandler(async (req, res) => {
    const {
      name,
      description,
      isPublic,
      maxMembers,
      category,
      tags,
      settings,
    } = req.body;

    // Generate unique invite code
    const generateInviteCode = async () => {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let code;
      let isUnique = false;

      while (!isUnique) {
        code = "";
        for (let i = 0; i < 8; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }

        const existingRoom = await Room.findOne({ inviteCode: code });
        if (!existingRoom) {
          isUnique = true;
        }
      }

      return code;
    };

    const inviteCode = await generateInviteCode();

    const room = new Room({
      name,
      description,
      owner: req.user.id,
      inviteCode,
      isPublic: isPublic || false,
      maxMembers: maxMembers || 50,
      category: category || "other",
      tags: tags || [],
      settings: settings || {},
    });

    // Add owner as first member
    room.addMember(req.user.id, "owner");

    await room.save();

    // Populate owner details
    await room.populate("owner", "name email avatar");

    res.status(201).json({
      success: true,
      data: {
        room,
        message: "Room created successfully",
      },
    });
  })
);

// @route   GET /api/rooms
// @desc    Get user's rooms and public rooms
// @access  Private
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, type = "all" } = req.query;
    const skip = (page - 1) * limit;

    let rooms;

    if (type === "my") {
      // Get user's rooms (owned and joined)
      rooms = await Room.findUserRooms(req.user.id)
        .limit(parseInt(limit))
        .skip(skip)
        .sort({ updatedAt: -1 });
    } else if (type === "public") {
      // Get public rooms
      rooms = await Room.findPublicRooms(parseInt(limit), skip);
    } else {
      // Get both user's rooms and public rooms
      const userRooms = await Room.findUserRooms(req.user.id);
      const publicRooms = await Room.findPublicRooms(parseInt(limit), skip);
      rooms = [...userRooms, ...publicRooms];
    }

    res.json({
      success: true,
      data: {
        rooms,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: rooms.length,
        },
      },
    });
  })
);

// @route   GET /api/rooms/:id
// @desc    Get room by ID
// @access  Private (must be member or public room)
router.get(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id)
      .populate("owner", "name email avatar")
      .populate("members.user", "name email avatar");

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user can access the room
    const isMember = room.isMember(req.user.id);
    const isOwner = room.owner._id.toString() === req.user.id;

    if (!isMember && !isOwner && !room.isPublic) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not a member of this room.",
      });
    }

    res.json({
      success: true,
      data: {
        room,
        userRole: room.getMemberRole(req.user.id),
        isOwner,
        isMember,
      },
    });
  })
);

// @route   POST /api/rooms/join/:inviteCode
// @desc    Join room using invite code
// @access  Private
router.post(
  "/join/:inviteCode",
  protect,
  asyncHandler(async (req, res) => {
    const { inviteCode } = req.params;

    const room = await Room.findByInviteCode(inviteCode).populate(
      "owner",
      "name email avatar"
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Invalid invite code or room not found",
      });
    }

    // Check if room is full
    if (room.isFull) {
      return res.status(400).json({
        success: false,
        message: "Room is full",
      });
    }

    // Check if user is already a member
    if (room.isMember(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "You are already a member of this room",
      });
    }

    // Add user to room
    const added = room.addMember(req.user.id, "member");

    if (!added) {
      return res.status(400).json({
        success: false,
        message: "Failed to join room",
      });
    }

    await room.save();

    res.json({
      success: true,
      data: {
        room,
        message: "Successfully joined the room",
      },
    });
  })
);

// @route   PUT /api/rooms/:id
// @desc    Update room (owner only)
// @access  Private
router.put(
  "/:id",
  protect,
  roomValidation,
  validate,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user is the owner
    if (room.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only room owner can update room settings",
      });
    }

    const {
      name,
      description,
      isPublic,
      maxMembers,
      category,
      tags,
      settings,
    } = req.body;

    // Update fields
    if (name) room.name = name;
    if (description !== undefined) room.description = description;
    if (isPublic !== undefined) room.isPublic = isPublic;
    if (maxMembers) room.maxMembers = maxMembers;
    if (category) room.category = category;
    if (tags) room.tags = tags;
    if (settings) room.settings = { ...room.settings, ...settings };

    await room.save();

    await room.populate("owner", "name email avatar");

    res.json({
      success: true,
      data: {
        room,
        message: "Room updated successfully",
      },
    });
  })
);

// @route   DELETE /api/rooms/:id
// @desc    Delete room (owner only)
// @access  Private
router.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user is the owner
    if (room.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only room owner can delete the room",
      });
    }

    await room.remove();

    res.json({
      success: true,
      message: "Room deleted successfully",
    });
  })
);

// @route   POST /api/rooms/:id/leave
// @desc    Leave room
// @access  Private
router.post(
  "/:id/leave",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user is a member
    if (!room.isMember(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "You are not a member of this room",
      });
    }

    // Check if user is the owner
    if (room.owner.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message:
          "Room owner cannot leave. Transfer ownership or delete the room.",
      });
    }

    // Remove user from room
    const removed = room.removeMember(req.user.id);

    if (!removed) {
      return res.status(400).json({
        success: false,
        message: "Failed to leave room",
      });
    }

    await room.save();

    res.json({
      success: true,
      message: "Successfully left the room",
    });
  })
);

// @route   POST /api/rooms/:id/members/:userId/remove
// @desc    Remove member from room (owner/admin only)
// @access  Private
router.post(
  "/:id/members/:userId/remove",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    const userRole = room.getMemberRole(req.user.id);

    // Check if user has permission to remove members
    if (userRole !== "owner" && userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to remove members",
      });
    }

    const targetUserId = req.params.userId;
    const targetUserRole = room.getMemberRole(targetUserId);

    // Prevent removing owner
    if (targetUserRole === "owner") {
      return res.status(400).json({
        success: false,
        message: "Cannot remove room owner",
      });
    }

    // Admin can only remove members, not other admins
    if (userRole === "admin" && targetUserRole === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admins can only remove regular members",
      });
    }

    const removed = room.removeMember(targetUserId);

    if (!removed) {
      return res.status(400).json({
        success: false,
        message: "Failed to remove member",
      });
    }

    await room.save();

    res.json({
      success: true,
      message: "Member removed successfully",
    });
  })
);

// @route   POST /api/rooms/:id/members/:userId/promote
// @desc    Promote member to admin (owner only)
// @access  Private
router.post(
  "/:id/members/:userId/promote",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user is the owner
    if (room.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only room owner can promote members",
      });
    }

    const targetUserId = req.params.userId;
    const memberIndex = room.members.findIndex(
      (member) => member.user.toString() === targetUserId
    );

    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Promote to admin
    room.members[memberIndex].role = "admin";
    room.members[memberIndex].permissions.canInvite = true;
    room.members[memberIndex].permissions.canDeleteContent = true;

    await room.save();

    res.json({
      success: true,
      message: "Member promoted to admin successfully",
    });
  })
);

// @route   GET /api/rooms/:id/invite
// @desc    Get room invite link
// @access  Private (must be member)
router.get(
  "/:id/invite",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user is a member
    if (!room.isMember(req.user.id) && room.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You must be a member to get invite link",
      });
    }

    const inviteUrl = `${req.protocol}://${req.get("host")}/join/${
      room.inviteCode
    }`;

    res.json({
      success: true,
      data: {
        inviteCode: room.inviteCode,
        inviteUrl,
        room: {
          name: room.name,
          description: room.description,
          memberCount: room.memberCount,
          maxMembers: room.maxMembers,
        },
      },
    });
  })
);

// @route   POST /api/rooms/:id/regenerate-invite
// @desc    Regenerate invite code (owner only)
// @access  Private
router.post(
  "/:id/regenerate-invite",
  protect,
  asyncHandler(async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check if user is the owner
    if (room.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only room owner can regenerate invite code",
      });
    }

    // Generate new invite code
    room.inviteCode = await room.generateInviteCode();
    await room.save();

    const inviteUrl = `${req.protocol}://${req.get("host")}/join/${
      room.inviteCode
    }`;

    res.json({
      success: true,
      data: {
        inviteCode: room.inviteCode,
        inviteUrl,
        message: "Invite code regenerated successfully",
      },
    });
  })
);

module.exports = router;
