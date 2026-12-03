internal import Foundation

/// The Keychain form of a `GoogleSession`. The one-time server auth code is never stored.
struct StoredSession: Codable {
  let id: String
  let email: String?
  let name: String?
  let givenName: String?
  let familyName: String?
  let photo: String?
  let scopes: [String]
  let idToken: String

  init(_ session: GoogleSession) {
    id = session.user.id
    email = session.user.email
    name = session.user.name
    givenName = session.user.givenName
    familyName = session.user.familyName
    photo = session.user.photo
    scopes = session.scopes
    idToken = session.idToken
  }

  var session: GoogleSession {
    let user = GoogleUser(
      id: id,
      email: email,
      name: name,
      givenName: givenName,
      familyName: familyName,
      photo: photo
    )
    return GoogleSession(user: user, scopes: scopes, idToken: idToken, serverAuthCode: nil)
  }
}
