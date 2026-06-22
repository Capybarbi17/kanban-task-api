# Homework II — MongoDB queries

Run these in `mongosh` against your database.

## 1. Active users — name and email only

```javascript
db.users.find(
  { status: "active" },
  { _id: 0, name: 1, email: 1 }
)
```

## 2. Count orders by status

```javascript
db.orders.aggregate([
  {
    $group: {
      _id: "$status",
      count: { $sum: 1 }
    }
  },
  {
    $project: {
      _id: 0,
      status: "$_id",
      count: 1
    }
  }
])
```

## 3. Top 5 users by total spend

Collection shape: `{ _id, userId, items, totalAmount, date }`

```javascript
db.orders.aggregate([
  {
    $group: {
      _id: "$userId",
      totalSpend: { $sum: "$totalAmount" }
    }
  },
  { $sort: { totalSpend: -1 } },
  { $limit: 5 },
  {
    $project: {
      _id: 0,
      userId: "$_id",
      totalSpend: 1
    }
  }
])
```
