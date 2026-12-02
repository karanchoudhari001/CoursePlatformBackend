const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 5000,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 1,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'any'],
      default: 'any',
    },
    duration: {
      type: String,
      default: '',
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      required: true,
    },
    demoVideoUrl: {
      type: String,
      required: true,
    },
    fullVideoPublicId: {
      type: String,
      required: true,
      select: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

courseSchema.methods.toPublicJSON = function () {
  return {
    _id: this._id,
    title: this.title,
    slug: this.slug,
    description: this.description,
    price: this.price,
    category: this.category,
    level: this.level,
    duration: this.duration,
    thumbnailUrl: this.thumbnailUrl,
    demoVideoUrl: this.demoVideoUrl,
    isPublished: this.isPublished,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('Course', courseSchema);