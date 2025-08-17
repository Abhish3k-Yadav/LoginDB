import express from 'express';
import multer from 'multer';
import { body, validationResult } from 'express-validator';
import { Employee } from '../models/Employee.js';
import { auth } from '../middleware/auth.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop();
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + '.' + ext);
  },
});

function fileFilter(req, file, cb) {
  if (['image/jpeg', 'image/png'].includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only jpg/png allowed'));
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB size limit
});

export const employeeRouter = express.Router();

// email duplicate check with optional excludeId (numeric f_Id or _id)
employeeRouter.get('/employees/check-email', auth, async (req, res) => {
  const { email, excludeId } = req.query;
  if (!email) return res.status(400).json({ message: 'email required' });
  let found = await Employee.findOne({ f_Email: email.toLowerCase() });
  if (found && excludeId) {
    const sameNumeric =
      /^[0-9]+$/.test(excludeId) && Number(excludeId) === found.f_Id;
    const sameMongo = String(found._id) === String(excludeId);
    if (sameNumeric || sameMongo) {
      found = null; // editing same record; treat as available
    }
  }
  res.json({ exists: !!found });
});

// list with search, pagination, sorting
employeeRouter.get('/employees', auth, async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    sortField = 'f_Id',
    sortOrder = 'asc',
    active,
  } = req.query;
  const filters = search
    ? {
        $or: [
          { f_Name: { $regex: search, $options: 'i' } },
          { f_Email: { $regex: search, $options: 'i' } },
          { f_Mobile: { $regex: search, $options: 'i' } },
          { f_Designation: { $regex: search, $options: 'i' } },
        ],
      }
    : {};
  if (active === 'true') filters.f_IsActive = true;
  else if (active === 'false') filters.f_IsActive = false;
  const sort = { [sortField]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Employee.find(filters).sort(sort).skip(skip).limit(Number(limit)),
    Employee.countDocuments(filters),
  ]);
  res.json({
    totalCount: total,
    items,
    page: Number(page),
    pages: Math.ceil(total / limit),
  });
});

// get single employee
employeeRouter.get('/employees/:id', auth, async (req, res) => {
  let emp = null;
  if (/^[0-9]+$/.test(req.params.id)) {
    emp = await Employee.findOne({ f_Id: Number(req.params.id) });
  } else {
    emp = await Employee.findById(req.params.id);
  }
  if (!emp) return res.status(404).json({ message: 'Not found' });
  res.json(emp);
});

employeeRouter.post(
  '/employees',
  auth,
  // multer middleware with size/type restrictions
  upload.single('image'),
  [
    body('name').notEmpty(),
    body('email').isEmail(),
    body('mobile').matches(/^[0-9]{7,15}$/),
    body('designation').isIn(['HR', 'Manager', 'Sales']),
    body('gender').isIn(['M', 'F']),
    body('course').custom((value) => {
      if (!value) throw new Error('course required');
      const arr = Array.isArray(value) ? value : value.split(',');
      const valid = ['MCA', 'BCA', 'BSC'];
      if (!arr.every((v) => valid.includes(v)))
        throw new Error('invalid course');
      return true;
    }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    // duplicate email check
    const exists = await Employee.findOne({
      f_Email: req.body.email.toLowerCase(),
    });
    if (exists)
      return res.status(400).json({ message: 'Email already exists' });
    const employee = await Employee.create({
      f_Image: req.file?.filename,
      f_Name: req.body.name,
      f_Email: req.body.email,
      f_Mobile: req.body.mobile,
      f_Designation: req.body.designation,
      f_Gender: req.body.gender,
      f_Course: Array.isArray(req.body.course)
        ? req.body.course
        : req.body.course.split(','),
    });
    res.status(201).json(employee);
  }
);

employeeRouter.put(
  '/employees/:id',
  auth,
  // upload handles file size/type; errors caught by global handler
  upload.single('image'),
  async (req, res) => {
    let emp = null;
    if (/^[0-9]+$/.test(req.params.id)) {
      emp = await Employee.findOne({ f_Id: Number(req.params.id) });
    } else {
      emp = await Employee.findById(req.params.id);
    }
    if (!emp) return res.status(404).json({ message: 'Not found' });
    // validations minimal; rely on schema
    if (req.file) emp.f_Image = req.file.filename;
    ['name', 'email', 'mobile', 'designation', 'gender', 'course'].forEach(
      (f) => {
        if (req.body[f] !== undefined) {
          switch (f) {
            case 'name':
              emp.f_Name = req.body[f];
              break;
            case 'email':
              emp.f_Email = req.body[f];
              break;
            case 'mobile':
              emp.f_Mobile = req.body[f];
              break;
            case 'designation':
              emp.f_Designation = req.body[f];
              break;
            case 'gender':
              emp.f_Gender = req.body[f];
              break;
            case 'course':
              emp.f_Course = Array.isArray(req.body[f])
                ? req.body[f]
                : req.body[f].split(',');
              break;
          }
        }
      }
    );
    try {
      await emp.save();
    } catch (e) {
      if (e.code === 11000 && e.keyPattern?.f_Email) {
        return res.status(400).json({ message: 'Email already exists' });
      }
      throw e;
    }
    res.json(emp);
  }
);

employeeRouter.delete('/employees/:id', auth, async (req, res) => {
  let emp = null;
  if (/^[0-9]+$/.test(req.params.id)) {
    emp = await Employee.findOneAndDelete({ f_Id: Number(req.params.id) });
  } else {
    emp = await Employee.findByIdAndDelete(req.params.id);
  }
  if (!emp) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

// toggle active
employeeRouter.patch('/employees/:id/active', auth, async (req, res) => {
  const { value } = req.body; // expected boolean
  let emp = null;
  if (/^[0-9]+$/.test(req.params.id))
    emp = await Employee.findOne({ f_Id: Number(req.params.id) });
  else emp = await Employee.findById(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Not found' });
  emp.f_IsActive = value === undefined ? !emp.f_IsActive : !!value;
  await emp.save();
  res.json({ f_Id: emp.f_Id, f_IsActive: emp.f_IsActive });
});
