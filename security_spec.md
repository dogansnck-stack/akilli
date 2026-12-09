# Security Specification & Threat Model — SınıfTahtası

## 1. Data Invariants
1. Every `ClassRoom` document at `/classes/{classId}` must have `teacherId == request.auth.uid` (verified user with `email_verified == true`), immutable after creation.
2. Every subcollection document (`students`, `attendanceEntries`, `outcomes`, `outcomeProgress`, `lessonNotes`) under `/classes/{classId}` must belong to an existing parent `ClassRoom` whose `teacherId == request.auth.uid` (Master Gate), and its own `teacherId` and `classId` fields must match `request.auth.uid` and the path `{classId}` respectively.
3. No unauthenticated or unverified-email user can read, list, create, update, or delete any classroom document or subcollection document.
4. All document IDs (`classId`, `studentId`, `entryId`, `outcomeId`, `progressId`, `noteId`) must conform to `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
5. All `createdAt` and `updatedAt` timestamps must equal `request.time` (server timestamp); `createdAt`, `teacherId`, and `classId` are immutable after creation.
6. All string fields enforce strict `.size()` bounds and enum constraints (`avatarColor`, `status`, `level`, `visualTheme`).
7. `keyPoints` in `LessonNote` is strictly bounded to `<= 8` items, with element type verification.
8. `allow list` rules explicitly validate `resource.data.teacherId == request.auth.uid` so unauthorized scraping is impossible even if client queries omit `where()` filters.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: `GET /classes/c1` or `CREATE /classes/c1` without `request.auth`.
2. **Unverified Email Spoof**: Authenticated user with `email_verified: false` attempting `CREATE /classes/c1`.
3. **Cross-Tenant Class Read**: Teacher B (`uid_b`) attempting `GET /classes/c1` owned by Teacher A (`uid_a`).
4. **Cross-Tenant List Scraping**: Teacher B querying `collection('classes')` without `where('teacherId', '==', 'uid_b')`.
5. **Identity Spoofing on Create**: Teacher B creating `/classes/c2` with `teacherId: 'uid_a'`.
6. **Shadow Field Injection**: Teacher A creating `/classes/c1/students/s1` with extra ghost field `isAdmin: true` or `role: 'superadmin'`.
7. **Immutable Owner Mutation**: Teacher A updating `/classes/c1` to change `teacherId` to `'uid_b'` or changing `createdAt`.
8. **Path-Payload Mismatch**: Teacher A creating `/classes/c1/students/s1` with `classId: 'c999'`.
9. **ID Poisoning**: Creating `/classes/` with a 200-character junk ID or special characters `../admin`.
10. **Enum Poisoning**: Setting `attendanceEntries` `status: 'hacked'` or `outcomeProgress` `level: 'super'`.
11. **Unbounded Array / Resource Exhaustion**: Creating a `LessonNote` with 25 items in `keyPoints` or a 5,000-character `summary`.
12. **Client Timestamp Forgery**: Creating or updating any document with a backdated client timestamp `createdAt` != `request.time`.
