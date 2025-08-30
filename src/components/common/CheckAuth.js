"use client"

import { useSession, signIn, signOut } from "next-auth/react"

const mySignIn = () => {
  signIn()
}

const CheckAuth = () => {
  const {data:session} = useSession()
  
  if(session) {
    return (
      <>
        Signed in as {session.user.email} <br />
        <button onClick={() => signOut()}>Sign out</button>
      </>
    )
  }
  return (
    <div className="ms-4">
      <button className="btn btn-outline-primary" onClick={mySignIn}>SignIn</button>
    </div>
  )
}

export default CheckAuth 

/*
import {getServerSession} from "next-auth"

const CheckAuth = async () => {
  const session = await getServerSession()

  return (
    <div>{session ? "Logout" : "Login"}</div>
  )
}

export default CheckAuth 
*/