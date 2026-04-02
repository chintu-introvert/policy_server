const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
    getAllPolicies,
    getPolicyById,
    createPolicy,
    updatePolicy,
    deletePolicy
} = require('../controllers/policyController');

// GET all policies (public — no auth required, matches frontend getAllPolicies())
router.get('/', getAllPolicies);

// GET single policy by ID
router.get('/:id', authMiddleware, getPolicyById);

// POST create new policy (admin only)
router.post('/', authMiddleware, createPolicy);

// PUT update policy by ID (admin only)
router.put('/:id', authMiddleware, updatePolicy);

// DELETE policy by ID (admin only)
router.delete('/:id', authMiddleware, deletePolicy);

module.exports = router;