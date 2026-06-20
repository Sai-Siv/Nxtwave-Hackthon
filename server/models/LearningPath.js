import { db } from '../config/firebase.js';

const PATHS_COLLECTION = 'learningPaths';

class LearningPathQuery {
  constructor(queryRef) {
    this.queryRef = queryRef;
    this._lean = false;
  }

  sort(sortObj) {
    // sortObj usually looks like { createdAt: -1 }
    for (const [key, val] of Object.entries(sortObj)) {
      this.queryRef = this.queryRef.orderBy(key, val === -1 ? 'desc' : 'asc');
    }
    return this;
  }

  limit(num) {
    if (num) {
      this.queryRef = this.queryRef.limit(num);
    }
    return this;
  }

  skip(num) {
    if (num) {
      this.queryRef = this.queryRef.offset(num);
    }
    return this;
  }

  select(fieldsString) {
    this._selectFields = fieldsString.split(' ').filter(Boolean);
    return this;
  }

  lean() {
    this._lean = true;
    return this;
  }

  async exec() {
    return this.then((resolve, reject) => {
      this.execute().then(resolve).catch(reject);
    });
  }

  async execute() {
    const snapshot = await this.queryRef.get();
    return snapshot.docs.map(doc => {
      const data = doc.data();
      // Handle timestamps conversion if necessary
      if (data.createdAt && data.createdAt.toDate) {
         data.createdAt = data.createdAt.toDate();
      }
      if (data.updatedAt && data.updatedAt.toDate) {
         data.updatedAt = data.updatedAt.toDate();
      }
      
      let obj = { _id: doc.id, ...data };
      
      if (this._selectFields && this._selectFields.length > 0) {
        const filteredObj = { _id: obj._id };
        for (const field of this._selectFields) {
           if (field.startsWith('-')) {
             delete obj[field.substring(1)];
             filteredObj[field.substring(1)] = undefined; // actually we just want to include other fields if not mixed
           } else {
             filteredObj[field] = obj[field];
           }
        }
        // If it's an inclusive selection
        if (!this._selectFields.some(f => f.startsWith('-'))) {
           obj = filteredObj;
        } else {
           // It's an exclusive selection
           for (const field of this._selectFields) {
             if (field.startsWith('-')) {
               delete obj[field.substring(1)];
             }
           }
        }
      }

      if (!this._lean) {
         return new LearningPath(obj);
      }
      return obj;
    });
  }

  // Support direct await
  then(onfulfilled, onrejected) {
    return this.execute().then(onfulfilled, onrejected);
  }
}

class LearningPath {
  constructor(data) {
    this._id = data._id || data.id;
    this.skills = data.skills || [];
    this.goal = data.goal || '';
    this.path = data.path || [];
    this.generatedBy = data.generatedBy || 'ai';
    this.userId = data.userId || null;
    this.completedSteps = data.completedSteps || [];
    this.metadata = data.metadata || {};
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Create method
  static async create(data) {
    const newPath = new LearningPath(data);
    await newPath.save();
    return newPath;
  }

  // Save instance
  async save() {
    try {
      const pathData = {
        skills: this.skills,
        goal: this.goal,
        path: this.path,
        generatedBy: this.generatedBy,
        userId: this.userId,
        completedSteps: this.completedSteps,
        metadata: this.metadata,
        createdAt: this.createdAt,
        updatedAt: new Date()
      };

      if (this._id) {
        await db.collection(PATHS_COLLECTION).doc(this._id).set(pathData, { merge: true });
      } else {
        const docRef = await db.collection(PATHS_COLLECTION).add(pathData);
        this._id = docRef.id;
      }
      return this;
    } catch (error) {
      console.error("Error saving learning path:", error);
      throw error;
    }
  }

  // Find multiple paths
  static find(queryObj = {}) {
    let queryRef = db.collection(PATHS_COLLECTION);
    for (const [key, val] of Object.entries(queryObj)) {
      queryRef = queryRef.where(key, '==', val);
    }
    return new LearningPathQuery(queryRef);
  }

  // Find single path
  static async findOne(query) {
    let queryRef = db.collection(PATHS_COLLECTION);
    
    // Special handling for _id
    if (query._id) {
       const doc = await queryRef.doc(query._id).get();
       if (!doc.exists) return null;
       
       let match = true;
       for (const [key, val] of Object.entries(query)) {
         if (key !== '_id' && doc.data()[key] !== val) {
            match = false;
            break;
         }
       }
       if (match) {
         return new LearningPath({ _id: doc.id, ...doc.data() });
       }
       return null;
    }
    
    for (const [key, val] of Object.entries(query)) {
      queryRef = queryRef.where(key, '==', val);
    }
    
    const snapshot = await queryRef.limit(1).get();
    if (snapshot.empty) return null;
    
    const doc = snapshot.docs[0];
    return new LearningPath({ _id: doc.id, ...doc.data() });
  }

  // Find and Delete
  static async findOneAndDelete(query) {
    const path = await LearningPath.findOne(query);
    if (!path) return null;
    
    await db.collection(PATHS_COLLECTION).doc(path._id).delete();
    return path;
  }

  // Delete Multiple
  static async deleteMany(query) {
    let queryRef = db.collection(PATHS_COLLECTION);
    for (const [key, val] of Object.entries(query)) {
      queryRef = queryRef.where(key, '==', val);
    }
    const snapshot = await queryRef.get();
    
    // In Firestore, we have to delete docs one by one or in batches.
    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    return { deletedCount: snapshot.size };
  }

  // Count documents
  static async countDocuments(query = {}) {
    let queryRef = db.collection(PATHS_COLLECTION);
    for (const [key, val] of Object.entries(query)) {
      queryRef = queryRef.where(key, '==', val);
    }
    const snapshot = await queryRef.count().get();
    return snapshot.data().count;
  }

  // Aggregate (in-memory simulation for popular skills and goals)
  static async aggregate(pipeline) {
    // This is a naive in-memory implementation just for the dashboard
    const snapshot = await db.collection(PATHS_COLLECTION).get();
    let data = snapshot.docs.map(doc => doc.data());

    for (const stage of pipeline) {
      if (stage.$unwind) {
        const field = stage.$unwind.substring(1);
        const newData = [];
        for (const item of data) {
          if (Array.isArray(item[field])) {
            for (const val of item[field]) {
              newData.push({ ...item, [field]: val });
            }
          } else {
             newData.push(item);
          }
        }
        data = newData;
      } else if (stage.$group) {
        const groupBy = stage.$group._id ? stage.$group._id.substring(1) : null;
        const groups = {};
        for (const item of data) {
           const key = groupBy ? item[groupBy] : 'all';
           if (!groups[key]) groups[key] = { _id: key, count: 0 };
           if (stage.$group.count && stage.$group.count.$sum) {
             groups[key].count += stage.$group.count.$sum;
           }
        }
        data = Object.values(groups);
      } else if (stage.$sort) {
        const sortField = Object.keys(stage.$sort)[0];
        const sortDir = stage.$sort[sortField];
        data.sort((a, b) => {
          if (a[sortField] < b[sortField]) return sortDir === 1 ? -1 : 1;
          if (a[sortField] > b[sortField]) return sortDir === 1 ? 1 : -1;
          return 0;
        });
      } else if (stage.$limit) {
        data = data.slice(0, stage.$limit);
      }
    }

    return data;
  }
}

export default LearningPath;
