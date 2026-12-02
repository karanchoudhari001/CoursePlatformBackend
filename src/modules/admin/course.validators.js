const Joi = require('joi');

const createCourseSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().min(10).max(5000).required(),
  price: Joi.number().integer().min(1).required(),
  category: Joi.string().trim().max(100).default('General'),
  level: Joi.string()
    .valid('beginner', 'intermediate', 'advanced', 'any')
    .default('any'),
  duration: Joi.string().trim().max(50).allow('').default(''),
  isPublished: Joi.boolean().default(true),
});

const updateCourseSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200),
  description: Joi.string().trim().min(10).max(5000),
  price: Joi.number().integer().min(1),
  category: Joi.string().trim().max(100),
  level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'any'),
  duration: Joi.string().trim().max(50).allow(''),
  isPublished: Joi.boolean(),
}).min(1);

module.exports = { createCourseSchema, updateCourseSchema };