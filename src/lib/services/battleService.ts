import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  where, 
  limit, 
  orderBy, 
  getDocs,
  runTransaction,
  type Unsubscribe
} from 'firebase/firestore';
import type { Battle } from '../../types/game';
import { translations } from '../../translations';

export class BattleService {
  private static COLLECTION = 'battles';

  static async findOrCreateBattle(displayName: string): Promise<string> {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');

    try {
      // 1. Look for an existing "waiting" battle
      const q = query(
        collection(db, this.COLLECTION),
        where('status', '==', 'waiting'),
        orderBy('createdAt', 'asc'),
        limit(5) // Get a few to increase chances of finding a valid one
      );

      const snapshot = await getDocs(q);
      
      for (const battleDoc of snapshot.docs) {
        const battleRef = doc(db, this.COLLECTION, battleDoc.id);
        
        try {
          const result = await runTransaction(db, async (transaction) => {
            const doc = await transaction.get(battleRef);
            if (!doc.exists()) return null;
            
            const data = doc.data() as any;
            // Check if still waiting and not already in it
            if (data.status === 'waiting' && data.players.length < 2 && !data.players.find((p: any) => p.uid === userId)) {
              const newPlayers = [
                ...data.players,
                {
                  uid: userId,
                  displayName,
                  progress: 0,
                  isFinished: false
                }
              ];
              
              transaction.update(battleRef, {
                players: newPlayers,
                status: 'starting',
                startTime: new Date().toISOString()
              });
              return battleDoc.id;
            }
            return null;
          });
          
          if (result) return result;
        } catch (e) {
          console.error('Transaction failed for battle', battleDoc.id, e);
          // Continue to next battle if this one failed
        }
      }

      // 2. Create a new battle if none found or joined
      const tier5Words = translations.en.typingLevels[5] || ['Battle', 'Time', 'Typing', 'Challenge'];
      const randomWords = [...tier5Words].sort(() => Math.random() - 0.5).slice(0, 3);

      const battleFishes = [
        'mekong_catfish', 'giant_snakehead', 'arowana', 'golden_mahseer', 'barramundi',
        'arapaima', 'piraiba', 'golden_dorado', 'payara', 'electric_eel'
      ];
      const randomFishId = battleFishes[Math.floor(Math.random() * battleFishes.length)];

      const newBattle = {
        status: 'waiting',
        players: [{
          uid: userId,
          displayName,
          progress: 0,
          isFinished: false
        }],
        createdAt: new Date().toISOString(),
        words: randomWords,
        fishId: randomFishId
      };

      const docRef = await addDoc(collection(db, this.COLLECTION), newBattle);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, this.COLLECTION);
      throw error;
    }
  }

  static subscribeToBattle(battleId: string, callback: (battle: Battle) => void): Unsubscribe {
    return onSnapshot(doc(db, this.COLLECTION, battleId), (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() } as Battle);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `${this.COLLECTION}/${battleId}`);
    });
  }

  static async updateProgress(battleId: string, progress: number, isFinished: boolean = false) {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    try {
      const battleRef = doc(db, this.COLLECTION, battleId);
      
      await runTransaction(db, async (transaction) => {
        const battleDoc = await transaction.get(battleRef);
        if (!battleDoc.exists()) return;
        
        const battleData = battleDoc.data() as Battle;
        const playerIndex = battleData.players.findIndex(p => p.uid === userId);
        
        if (playerIndex === -1) return;

        const newPlayers = [...battleData.players];
        const updatedPlayer = {
          ...newPlayers[playerIndex],
          progress,
          isFinished
        };

        if (isFinished) {
          updatedPlayer.finishTime = Date.now();
        } else if ('finishTime' in updatedPlayer) {
          delete updatedPlayer.finishTime;
        }

        newPlayers[playerIndex] = updatedPlayer;

        const updates: any = { players: newPlayers };
        
        // Check if battle is finished
        if (isFinished) {
          // The first person to finish is the winner
          // We check both winnerId and status to be absolutely sure
          if (!battleData.winnerId && battleData.status !== 'finished') {
            updates.winnerId = userId;
            updates.status = 'finished';
          } else {
            // If someone already won, just check if everyone is finished to close the battle
            const allFinished = newPlayers.every(p => p.isFinished);
            if (allFinished) {
              updates.status = 'finished';
            }
          }
        }

        transaction.update(battleRef, updates);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${this.COLLECTION}/${battleId}`);
    }
  }

  static async cancelBattle(battleId: string) {
    try {
      await updateDoc(doc(db, this.COLLECTION, battleId), {
        status: 'cancelled'
      });
    } catch (error) {
      console.error('Error cancelling battle:', error);
    }
  }
}
