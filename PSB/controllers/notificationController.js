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

// --- ROUTE 2: Admin Broadcast (POST /api/notifications/broadcast) ---
const sendBroadcast = async (req, res) => {
    // 1. SECURITY CHECK (Crucial!)
    // Check for a secret key in headers to prevent hackers from spamming your users.
    const adminKey = req.headers['x-admin-key'];
    if (adminKey !== process.env.ADMIN_SECRET_KEY) {
        return res.status(403).json({ error: 'Unauthorized: Admin access only' });
    }

    // Allow for a more detailed payload from the admin client
    const { title, body, url, icon, tag } = req.body;

    if (!title || !body) {
        return res.status(400).json({ error: 'Title and body are required.' });
    }

    try {
        // 2. Fetch ALL subscriptions from the model
        // This is now handled in batches to support large numbers of users.
        const subscriptions = await NotificationModel.getAllSubscriptions();

        if (subscriptions.length === 0) {
            return res.json({ success: true, message: 'No devices to send notifications to.' });
        }

        console.log(`Starting broadcast to ${subscriptions.length} devices in batches...`);

        // Use a richer, more consistent payload format
        const payload = JSON.stringify({
            title,
            body,
            icon: icon || '/icon-192x192.png', // A default app icon
            badge: '/badge-72x72.png',         // The monochrome badge for the status bar
            tag: tag || 'general-broadcast',   // A consistent tag to make new broadcasts replace old ones
            data: {
                url: url || '/' // URL to open on click
            }
        });

        const batchSize = 1000; // Process 1000 subscriptions at a time
        let successfulSends = 0;
        let failedSends = 0;

        for (let i = 0; i < subscriptions.length; i += batchSize) {
            const batch = subscriptions.slice(i, i + batchSize);
            console.log(`Processing batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(subscriptions.length / batchSize)}...`);

            const promises = batch.map(sub => {
                const pushConfig = {
                    endpoint: sub.endpoint,
                    keys: { p256dh: sub.p256dh, auth: sub.auth }
                };

                return webPush.sendNotification(pushConfig, payload)
                    .then(() => { 
                        successfulSends++; 
                    })
                    .catch(async (err) => {
                        failedSends++;
                        // If subscription is expired or invalid, remove it from the database.
                        if (err.statusCode === 410 || err.statusCode === 404) {
                            await NotificationModel.deleteSubscriptionByEndpoint(sub.endpoint);
                        } else {
                            console.error(`Push Error for endpoint ${sub.endpoint}:`, err.message);
                        }
                    });
            });
            await Promise.all(promises);

            // **THROTTLING**: Add a 1-second delay between batches if there are more to process.
            // This prevents overwhelming the push service providers.
            if (i + batchSize < subscriptions.length) {
                console.log('Waiting for 1 second before next batch...');
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        console.log('Broadcast finished.');
        res.json({ 
            success: true, message: 'Broadcast finished.',
            totalDevices: subscriptions.length, successfulSends, failedSends 
        });

    } catch (err) {
        console.error('Broadcast Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// --- ROUTE 3: Unsubscribe User (POST /api/notifications/unsubscribe) ---
const unsubscribeUser = async (req, res) => {
    // Expecting: { endpoint: "..." }
    const { endpoint } = req.body;
    const userId = req.user.id;

    if (!endpoint) {
        return res.status(400).json({ error: 'Endpoint is required to unsubscribe' });
    }

    try {
        // We could also pass userId to the model to ensure a user can only delete their own subscriptions,
        // but deleting by the unique endpoint is generally sufficient and simpler.
        await NotificationModel.deleteSubscriptionByEndpoint(endpoint);
        
        // console.log(`User ${userId} unsubscribed device with endpoint: ${endpoint}`);
        res.status(200).json({ message: 'Device unsubscribed successfully' });

    } catch (err) {
        console.error('Unsubscription Error:', err);
        res.status(500).json({ error: 'Database error while unsubscribing' });
    }
};

module.exports = { subscribeUser, sendNotificationToUser, sendBroadcast, unsubscribeUser };