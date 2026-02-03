const webPush = require('web-push');
const NotificationModel = require('../models/notificationModel');

// 1. Configure Keys (Use environment variables in production!)
const publicVapidKey = process.env.VAPID_PUBLIC_KEY ;
const privateVapidKey = process.env.VAPID_PRIVATE_KEY ;

if (!publicVapidKey || !privateVapidKey) {
    console.warn('VAPID keys are not set. Push notifications will not work. Please set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY environment variables.');
} else {
    try {
        webPush.setVapidDetails(
          'mailto:purposesync.selfdiscovery@gmail.com', // Your admin email
          publicVapidKey,
          privateVapidKey
        );
    } catch (error) {
        console.error('Could not configure web-push. Please check your VAPID keys are correct and URL-safe Base64.', error.message);
    }
}

// --- ROUTE 1: Subscribe User (POST /api/notifications/subscribe) ---
const subscribeUser = async (req, res) => {
    // Expecting: { subscription: { endpoint, keys: { p256dh, auth } } }
    const { subscription } = req.body;
    const userId = req.user.id; // Corrected based on other controllers

    if (!subscription || !subscription.endpoint) {
        return res.status(400).json({ error: 'Invalid subscription object' });
    }

    try {
        await NotificationModel.saveSubscription({ userId, subscription });

        res.status(201).json({ message: 'Device subscribed successfully' });

    } catch (err) {
        console.error('Subscription Error:', err);
        res.status(500).json({ error: 'Database error while subscribing' });
    }
};

// --- HELPER FUNCTION: Send Notification to a Specific User ---
// You will call this function from your Chat or Story Mode logic
const sendNotificationToUser = async (targetUserId, payload) => {
    try {
        // 1. Get all devices for this user from the model
        const subscriptions = await NotificationModel.getSubscriptionsByUserId(targetUserId);

        if (subscriptions.length === 0) {
            console.log(`No push subscriptions found for user ${targetUserId}.`);
            return;
        }

        const notificationPayload = JSON.stringify(payload); // { title: "Hi", body: "..." }

        // 2. Send to all devices in parallel
        const promises = subscriptions.map(sub => {
            const pushConfig = {
                endpoint: sub.endpoint,
                keys: {
                    p256dh: sub.p256dh,
                    auth: sub.auth
                }
            };

            return webPush.sendNotification(pushConfig, notificationPayload)
                .catch(async (err) => {
                    // CLEANUP: If the status is 410 (Gone) or 404 (Not Found), the subscription is invalid.
                    // We should delete it from DB to keep it clean.
                    if (err.statusCode === 410 || err.statusCode === 404) {
                        console.log(`Subscription expired for ${sub.endpoint}, deleting...`);
                        await NotificationModel.deleteSubscriptionByEndpoint(sub.endpoint);
                    } else {
                        console.error('Push Error:', err);
                    }
                });
        });

        await Promise.all(promises);
        console.log(`Notification sent to user ${targetUserId}`);

    } catch (err) {
        console.error('Error sending notification:', err);
    }
};

module.exports = { subscribeUser, sendNotificationToUser };