const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

dotenv.config();

async function seedDatabase() {
  try {
    await connectDB();

    await Claim.deleteMany({});
    await Item.deleteMany({});
    await User.deleteMany({});

    const [alice, bob] = await User.create([
      {
        name: 'Alice Johnson',
        email: 'alice@campus.edu',
        password: 'password123',
        role: 'user',
      },
      {
        name: 'Bob Patel',
        email: 'bob@campus.edu',
        password: 'password123',
        role: 'user',
      },
    ]);

    const now = Date.now();
    const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);

    const sampleItems = [
      {
        itemName: 'Sony Wireless Headphones',
        category: 'Electronics',
        description: 'Matte black over-ear Bluetooth headphones with soft padded earcups.',
        location: 'Central Library 2nd Floor',
        date: daysAgo(1),
        type: 'lost',
        status: 'Lost',
        privateDetails: 'Small scratch on left earcup and silver initials AJ inside headband.',
        userId: alice._id,
      },
      {
        itemName: 'Black Bluetooth Headphones',
        category: 'Electronics',
        description: 'Black over-ear wireless headphones left near the quiet study desks.',
        location: 'Central Library',
        date: daysAgo(1),
        type: 'found',
        status: 'Found',
        privateDetails: 'Initials AJ inside headband, in a grey fabric pouch.',
        userId: bob._id,
      },
      {
        itemName: 'Stainless Steel Water Bottle',
        category: 'Accessories',
        description: 'Navy blue 750ml insulated metal water bottle with a screw cap.',
        location: 'Science Block Cafeteria',
        date: daysAgo(2),
        type: 'found',
        status: 'Found',
        privateDetails: 'Has a small university robotics sticker near the bottom.',
        userId: bob._id,
      },
      {
        itemName: 'Student ID Card',
        category: 'Documents',
        description: 'College student ID card inside a clear plastic lanyard sleeve.',
        location: 'Main Auditorium Entrance',
        date: daysAgo(2),
        type: 'found',
        status: 'Found',
        privateDetails: 'Name on card: Rahul Verma, Computer Science Dept, ID ending 4092.',
        userId: alice._id,
      },
      {
        itemName: 'Brown Leather Wallet',
        category: 'Accessories',
        description: 'Slim bi-fold brown leather wallet lost after afternoon lecture.',
        location: 'Engineering Building Room 304',
        date: daysAgo(3),
        type: 'lost',
        status: 'Lost',
        privateDetails: 'Contains metro transit card and a library barcode sticker inside.',
        userId: alice._id,
      },
      {
        itemName: 'SanDisk 64GB USB Drive',
        category: 'Electronics',
        description: 'Black and red sliding flash drive attached to a small silver keyring.',
        location: 'Computer Lab B',
        date: daysAgo(3),
        type: 'found',
        status: 'Found',
        privateDetails: 'Folder named CS301_Project_Final is on the root directory.',
        userId: bob._id,
      },
      {
        itemName: 'Spiral Physics Notebook',
        category: 'Books and Stationery',
        description: 'Blue A4 hardcover spiral notebook with handwritten mechanics notes.',
        location: 'Lecture Hall C',
        date: daysAgo(4),
        type: 'lost',
        status: 'Lost',
        privateDetails: 'First page has contact number ending in 8814 and formulas in green ink.',
        userId: bob._id,
      },
      {
        itemName: 'Casio Scientific Calculator',
        category: 'Electronics',
        description: 'Casio fx-991EX ClassWiz scientific calculator with protective slide cover.',
        location: 'Math Department Lobby',
        date: daysAgo(4),
        type: 'found',
        status: 'Found',
        privateDetails: 'Name sticker peeled off on back, battery cover has blue tape.',
        userId: alice._id,
      },
      {
        itemName: 'Silver Analog Wrist Watch',
        category: 'Accessories',
        description: 'Classic silver stainless steel strap watch with white dial.',
        location: 'Sports Complex Locker Area',
        date: daysAgo(5),
        type: 'lost',
        status: 'Lost',
        privateDetails: 'Engraved date 12-08-2023 on the back plate.',
        userId: alice._id,
      },
      {
        itemName: 'Grey Padded Laptop Bag',
        category: 'Accessories',
        description: '15-inch charcoal grey shoulder laptop sleeve bag with front zipper pocket.',
        location: 'Student Union Lounge',
        date: daysAgo(6),
        type: 'found',
        status: 'Found',
        privateDetails: 'Front pocket contains a USB-C charger and two black whiteboard markers.',
        userId: bob._id,
      },
      {
        itemName: 'Compact Black Umbrella',
        category: 'Other',
        description: 'Foldable black windproof umbrella with wooden curved handle.',
        location: 'Bus Stop Gate 2',
        date: daysAgo(7),
        type: 'lost',
        status: 'Lost',
        privateDetails: 'Velcro strap has a small white thread repair stitch.',
        userId: bob._id,
      },
      {
        itemName: 'Navy Blue Hoodie',
        category: 'Clothing',
        description: 'Medium size campus pullover hoodie left on bench after evening practice.',
        location: 'Sports Complex Bleachers',
        date: daysAgo(5),
        type: 'found',
        status: 'Found',
        privateDetails: 'Left sleeve cuff has a tiny paint spot; size M tag.',
        userId: alice._id,
      },
    ];

    await Item.insertMany(sampleItems);

    console.log('Seed complete:');
    console.log(`- Users created: 2 (alice@campus.edu / bob@campus.edu, password: password123)`);
    console.log(`- Campus items created: ${sampleItems.length}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seedDatabase();
