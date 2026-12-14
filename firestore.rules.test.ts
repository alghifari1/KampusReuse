/**
 * KampusReuse Dirty Dozen Security Test Matrix
 * Documents expected PERMISSION_DENIED outcomes against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Ghost field injection on listing create',
    path: 'listings/test_listing_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Identity spoofing on listing create (sellerId != auth.uid)',
    path: 'listings/test_listing_2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Invalid document ID poisoning',
    path: 'listings/invalid..id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Client-forged timestamp on listing create',
    path: 'listings/test_listing_4',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Unverified email write attempt',
    path: 'listings/test_listing_5',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Cross-user PII read on /users/{otherUid}',
    path: 'users/other_uid',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Terminal state mutation on sold listing',
    path: 'listings/sold_listing_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Cross-user chat read',
    path: 'chats/private_chat_1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Chat participant hijacking on update',
    path: 'chats/private_chat_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Message sender spoofing',
    path: 'chats/private_chat_1/messages/msg_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Oversized description DoW payload',
    path: 'listings/test_listing_11',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Reopening completed purchase order',
    path: 'orders/completed_order_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
] as const;
