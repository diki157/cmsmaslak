export const GET = async ({ cookies }) => {
  try {
    const session = cookies.get("admin_session");

    if (!session || !session.value) {
      return new Response(JSON.stringify({ authenticated: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Try to parse the session to verify it's valid
    try {
      const sessionData = JSON.parse(session.value);
      if (sessionData && sessionData.id) {
        return new Response(
          JSON.stringify({
            authenticated: true,
            user: {
              id: sessionData.id,
              email: sessionData.email,
              role: sessionData.role,
            },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
    } catch (e) {
      // Invalid session format
      return new Response(JSON.stringify({ authenticated: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ authenticated: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Check Session Error:", error);
    return new Response(
      JSON.stringify({
        authenticated: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
