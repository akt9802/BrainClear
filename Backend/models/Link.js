const mongoose = require('mongoose');

const linkSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a link title'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  url: {
    type: String,
    required: [true, 'Please provide a URL'],
    trim: true,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Please provide a valid URL starting with http:// or https://'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [50, 'Category cannot be more than 50 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, 'Tag cannot be more than 20 characters']
  }],
  isFavorite: {
    type: Boolean,
    default: false
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  visitCount: {
    type: Number,
    default: 0
  },
  lastVisited: {
    type: Date
  },
  metadata: {
    domain: {
      type: String,
      trim: true
    },
    favicon: {
      type: String
    },
    thumbnail: {
      type: String
    }
  },
  notes: [{
    content: {
      type: String,
      required: true,
      maxlength: [500, 'Note cannot be more than 500 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
linkSchema.index({ user: 1, category: 1 });
linkSchema.index({ user: 1, isFavorite: 1 });
linkSchema.index({ user: 1, createdAt: -1 });
linkSchema.index({ user: 1, visitCount: -1 });

// Pre-save middleware to extract domain and validate URL
linkSchema.pre('save', function(next) {
  if (this.isModified('url')) {
    try {
      const url = new URL(this.url);
      this.metadata.domain = url.hostname.replace('www.', '');
    } catch (error) {
      // URL validation will handle this
    }
  }
  next();
});

// Instance method to increment visit count
linkSchema.methods.incrementVisit = function() {
  this.visitCount += 1;
  this.lastVisited = new Date();
  return this.save();
};

// Instance method to toggle favorite status
linkSchema.methods.toggleFavorite = function() {
  this.isFavorite = !this.isFavorite;
  return this.save();
};

// Instance method to add a note
linkSchema.methods.addNote = function(content) {
  this.notes.push({ content });
  return this.save();
};

// Instance method to add a tag
linkSchema.methods.addTag = function(tag) {
  if (!this.tags.includes(tag)) {
    this.tags.push(tag);
  }
  return this.save();
};

// Instance method to remove a tag
linkSchema.methods.removeTag = function(tag) {
  this.tags = this.tags.filter(t => t !== tag);
  return this.save();
};

// Static method to get favorite links
linkSchema.statics.getFavoriteLinks = function(userId) {
  return this.find({
    user: userId,
    isFavorite: true,
    isArchived: false
  }).sort({ updatedAt: -1 });
};

// Static method to get links by category
linkSchema.statics.getLinksByCategory = function(userId, category) {
  return this.find({
    user: userId,
    category: category,
    isArchived: false
  }).sort({ createdAt: -1 });
};

// Static method to get most visited links
linkSchema.statics.getMostVisitedLinks = function(userId, limit = 10) {
  return this.find({
    user: userId,
    isArchived: false
  })
  .sort({ visitCount: -1 })
  .limit(limit);
};

// Static method to search links
linkSchema.statics.searchLinks = function(userId, searchTerm) {
  return this.find({
    user: userId,
    isArchived: false,
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { category: { $regex: searchTerm, $options: 'i' } },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } }
    ]
  }).sort({ updatedAt: -1 });
};

// Virtual for domain name
linkSchema.virtual('domainName').get(function() {
  return this.metadata.domain || 'Unknown';
});

// Virtual for short URL
linkSchema.virtual('shortUrl').get(function() {
  if (this.url.length > 50) {
    return this.url.substring(0, 47) + '...';
  }
  return this.url;
});

// Ensure virtual fields are serialized
linkSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Link', linkSchema);
