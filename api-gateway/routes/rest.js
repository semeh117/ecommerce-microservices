const { Router } = require('express');
const userClient = require('../grpc/userClient');
const orderClient = require('../grpc/orderClient');
const notifClient = require('../grpc/notificationClient');

const router = Router();

// ─── USERS ───────────────────────────────────────────────
router.post('/users', async (req, res) => {
  try {
    const user = await userClient.createUser(req.body);
    res.status(201).json(user);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/users', async (req, res) => {
  try {
    const { users } = await userClient.listUsers();
    res.json(users);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await userClient.getUser({ id: parseInt(req.params.id) });
    res.json(user);
  } catch (err) { res.status(404).json({ error: err.message }); }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = await userClient.updateUser({ id: parseInt(req.params.id), ...req.body });
    res.json(user);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const result = await userClient.deleteUser({ id: parseInt(req.params.id) });
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── ORDERS ──────────────────────────────────────────────
router.post('/orders', async (req, res) => {
  try {
    const order = await orderClient.createOrder(req.body);
    res.status(201).json(order);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/orders', async (req, res) => {
  try {
    const { orders } = await orderClient.listOrders({ user_id: parseInt(req.query.user_id) || 0 });
    res.json(orders);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const order = await orderClient.getOrder({ id: parseInt(req.params.id) });
    res.json(order);
  } catch (err) { res.status(404).json({ error: err.message }); }
});

router.patch('/orders/:id/status', async (req, res) => {
  try {
    const order = await orderClient.updateOrderStatus({ id: parseInt(req.params.id), status: req.body.status });
    res.json(order);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/orders/:id', async (req, res) => {
  try {
    const result = await orderClient.deleteOrder({ id: parseInt(req.params.id) });
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── NOTIFICATIONS ────────────────────────────────────────
router.get('/notifications', async (req, res) => {
  try {
    const { notifications } = await notifClient.getNotifications({ user_id: parseInt(req.query.user_id) || 0 });
    res.json(notifications);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/notifications/:id', async (req, res) => {
  try {
    const notification = await notifClient.getNotification({ id: req.params.id });
    res.json(notification);
  } catch (err) { res.status(404).json({ error: err.message }); }
});

module.exports = router;