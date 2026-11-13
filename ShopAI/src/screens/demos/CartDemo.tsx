import React, { useReducer } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

interface CartItem {
  id: string;
  name: string;
  qty: number;
}

type CartState = CartItem[];

type CartAction =
  | {
      type: 'ADD';
      payload: {
        id: string;
        name: string;
      };
    }
  | {
      type: 'REMOVE';
      payload: {
        id: string;
      };
    };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find(item => item.id === action.payload.id);

      if (existing) {
        return state.map(item =>
          item.id === action.payload.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }

      return [...state, { ...action.payload, qty: 1 }];
    }

    case 'REMOVE':
      return state.filter(item => item.id !== action.payload.id);

    default:
      return state;
  }
}

const CartDemo = () => {
  const [cart, dispatch] = useReducer(cartReducer, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>useReducer — Cart Demo</Text>

      <Text style={styles.count}>Số món trong giỏ: {cart.length}</Text>

      {cart.map(item => (
        <Text key={item.id} style={styles.item}>
          {item.name} — SL: {item.qty}
        </Text>
      ))}

      <Pressable
        style={styles.button}
        onPress={() =>
          dispatch({
            type: 'ADD',
            payload: {
              id: 'ip15',
              name: 'iPhone 15',
            },
          })
        }
      >
        <Text style={styles.buttonText}>Thêm iPhone</Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() =>
          dispatch({
            type: 'REMOVE',
            payload: {
              id: 'ip15',
            },
          })
        }
      >
        <Text style={styles.buttonText}>Xoá iPhone</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
  },

  count: {
    fontSize: 18,
    marginBottom: 10,
  },

  item: {
    fontSize: 16,
    marginBottom: 8,
  },

  button: {
    backgroundColor: '#FF4D4F',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default CartDemo;
