import { db } from '../config/firebase.js';
import bcrypt from 'bcryptjs';

const USERS_COLLECTION = 'users';

class User {
  constructor(data) {
    this._id = data._id || data.id;
    this.username = data.username?.toLowerCase() || '';
    this.email = data.email?.toLowerCase() || '';
    this.password = data.password || '';
    this.name = data.name || '';
    this.profilePicture = data.profilePicture || null;
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.role = data.role || 'user';
    this.lastLogin = data.lastLogin || null;
    this.learningPaths = data.learningPaths || [];
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Find user by ID
  static async findById(id) {
    if (!id) return null;
    try {
      const doc = await db.collection(USERS_COLLECTION).doc(id).get();
      if (!doc.exists) return null;
      return new User({ _id: doc.id, ...doc.data() });
    } catch (error) {
      console.error("Error finding user by ID:", error);
      throw error;
    }
  }

  // Find a single user matching query constraints.
  // E.g. findOne({ $or: [{ email: 'x' }, { username: 'x' }] })
  // We'll manually handle the $or logic for username/email
  static async findOne(query) {
    try {
      let queryRef = db.collection(USERS_COLLECTION);
      let docs = [];

      if (query.$or) {
        // Firestore doesn't natively support $or for different fields easily without multiple queries or 'in' arrays.
        // We will run multiple queries and merge the results.
        for (const condition of query.$or) {
          const key = Object.keys(condition)[0];
          const val = condition[key];
          const snapshot = await queryRef.where(key, '==', val).limit(1).get();
          if (!snapshot.empty) {
            docs.push(snapshot.docs[0]);
          }
        }
      } else {
        // Simple and query
        for (const [key, val] of Object.entries(query)) {
          if (key !== '_id') {
            queryRef = queryRef.where(key, '==', val);
          }
        }
        const snapshot = await queryRef.limit(1).get();
        if (!snapshot.empty) docs.push(snapshot.docs[0]);
      }

      if (docs.length === 0) return null;
      
      const doc = docs[0];
      return new User({ _id: doc.id, ...doc.data() });
    } catch (error) {
      console.error("Error finding user:", error);
      throw error;
    }
  }

  // Update user
  static async findByIdAndUpdate(id, updateData, options = {}) {
    if (!id) return null;
    try {
      const docRef = db.collection(USERS_COLLECTION).doc(id);
      const doc = await docRef.get();
      if (!doc.exists) return null;

      let actualUpdateData = updateData;
      if (updateData.$set) {
         actualUpdateData = updateData.$set;
      }
      actualUpdateData.updatedAt = new Date();
      await docRef.update(actualUpdateData);

      if (options.new) {
        const updatedDoc = await docRef.get();
        return new User({ _id: updatedDoc.id, ...updatedDoc.data() });
      }
      return new User({ _id: doc.id, ...doc.data() });
    } catch (error) {
      console.error("Error updating user:", error);
      throw error;
    }
  }

  // Delete user by ID
  static async findByIdAndDelete(id) {
    if (!id) return null;
    try {
      const docRef = db.collection(USERS_COLLECTION).doc(id);
      const doc = await docRef.get();
      if (!doc.exists) return null;

      await docRef.delete();
      return new User({ _id: doc.id, ...doc.data() });
    } catch (error) {
      console.error("Error deleting user:", error);
      throw error;
    }
  }

  // Save the current instance to Firestore
  async save() {
    try {
      const userData = {
        username: this.username,
        email: this.email,
        name: this.name,
        profilePicture: this.profilePicture,
        isActive: this.isActive,
        role: this.role,
        lastLogin: this.lastLogin,
        learningPaths: this.learningPaths,
        createdAt: this.createdAt,
        updatedAt: new Date()
      };

      // Hash password if it's not already hashed (basic check: doesn't start with $2)
      if (this.password && !this.password.startsWith('$2')) {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
      }
      
      userData.password = this.password;

      if (this._id) {
        await db.collection(USERS_COLLECTION).doc(this._id).set(userData, { merge: true });
      } else {
        const docRef = await db.collection(USERS_COLLECTION).add(userData);
        this._id = docRef.id;
      }
      
      return this;
    } catch (error) {
      console.error("Error saving user:", error);
      throw error;
    }
  }

  // Compare password
  async comparePassword(candidatePassword) {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
  }

  // Update last login
  async updateLastLogin() {
    this.lastLogin = new Date();
    return this.save();
  }

  // Custom function to return user without password
  select(fieldsString) {
    const userCopy = { ...this };
    if (fieldsString.includes('-password')) {
      delete userCopy.password;
    }
    return userCopy;
  }
}

export default User;