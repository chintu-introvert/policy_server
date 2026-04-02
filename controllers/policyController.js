const Policy = require('../models/Policy');

// GET all policies
const getAllPolicies = async (req, res) => {
  try {
    const policies = await Policy.findAll();
    res.status(200).json(policies);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching policies' });
  }
};

// GET single policy (for edit)
const getPolicyById = async (req, res) => {
  try {
    const policy = await Policy.findByPk(req.params.id);
    if (!policy) return res.status(404).json({ error: 'Policy not found' });
    res.status(200).json(policy);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching policy' });
  }
};

// GET new policy form (Frontend needs to handle this)
const getNewPolicyForm = (req, res) => {
  res.status(200).json({ message: 'Please use the POST /policies route to create a new policy' });
};

// POST create policy
const createPolicy = async (req, res) => {
  try {
    const { name, premium, coverage, duration, eligibility, benefits } = req.body;

    // Convert benefits string to array
    const benefitsArray = typeof benefits === 'string'
      ? benefits.split(',').map(b => b.trim()).filter(b => b)
      : (Array.isArray(benefits) ? benefits : []);

    const newPolicy = await Policy.create({
      name, premium, coverage,
      duration, eligibility,
      benefits: benefitsArray
    });

    res.status(201).json({ message: 'Policy created successfully', policy: newPolicy });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error creating policy' });
  }
};

// PUT/PATCH update policy
const updatePolicy = async (req, res) => {
  try {
    const { name, premium, coverage, duration, eligibility, benefits } = req.body;

    const benefitsArray = typeof benefits === 'string'
      ? benefits.split(',').map(b => b.trim()).filter(b => b)
      : (Array.isArray(benefits) ? benefits : []);

    const [updated] = await Policy.update(
      { name, premium, coverage, duration, eligibility, benefits: benefitsArray },
      { where: { id: req.params.id } }
    );

    if (updated) {
       const updatedPolicy = await Policy.findByPk(req.params.id);
       return res.status(200).json({ message: 'Policy updated successfully', policy: updatedPolicy });
    }
    
    res.status(404).json({ error: 'Policy not found' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating policy' });
  }
};

// DELETE delete policy
const deletePolicy = async (req, res) => {
  try {
    const deleted = await Policy.destroy({ where: { id: req.params.id } });
    if (deleted) {
      return res.status(200).json({ message: 'Policy deleted successfully' });
    }
    res.status(404).json({ error: 'Policy not found' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting policy' });
  }
};

module.exports = {
  getAllPolicies, getPolicyById, getNewPolicyForm,
  createPolicy, updatePolicy, deletePolicy
};