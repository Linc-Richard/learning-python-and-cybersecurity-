// Application identity and versioning.
// Kept in one place so the UI, the desktop shell and the release tooling can
// all read the same facts. Bump APP_VERSION here and in package.json together.

export const APP_NAME = 'PythonNexus'
export const APP_VERSION = '1.0.0'

// Version of the persisted progress data. Raised only when the state shape
// changes in a way old versions cannot read; see progressReducer (which
// normalizes older saved states into the current shape on load).
export const SCHEMA_VERSION = 1